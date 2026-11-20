const multer = require("multer");
const sharp = require("sharp");

// Resource limits
const DEFAULT_MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MiB
const DEFAULT_MAX_DIMENSION = 4096; // 4096 px max width/height
const DEFAULT_MAX_PIXELS = 16777216; // 16.7 Megapixels (~4096 x 4096)
const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp"
]);

/**
 * Inspects binary magic numbers to determine actual image MIME type.
 * @param {Buffer} buffer - Raw file buffer
 * @returns {string|null} - Detected MIME type or null
 */
function detectImageMime(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
        return null;
    }

    // JPEG: FF D8 FF
    if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
        return "image/jpeg";
    }

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4E &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0D &&
        buffer[5] === 0x0A &&
        buffer[6] === 0x1A &&
        buffer[7] === 0x0A
    ) {
        return "image/png";
    }

    // WebP: RIFF (bytes 0-3) ... WEBP (bytes 8-11)
    if (
        buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
        buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50
    ) {
        return "image/webp";
    }

    return null;
}

/**
 * Validates a file buffer against authentic image signatures.
 * Detects MIME spoofing and unknown file types.
 * @param {Buffer} buffer - Uploaded byte buffer
 * @param {string} [claimedMime] - Browser-provided Content-Type header
 * @returns {{ valid: boolean, detectedMime?: string, error?: string }}
 */
function verifyImageBuffer(buffer, claimedMime) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
        return {
            valid: false,
            error: "File is too small or invalid binary payload"
        };
    }

    const detectedMime = detectImageMime(buffer);
    if (!detectedMime) {
        return {
            valid: false,
            error: "File content does not match a valid image signature (JPEG, PNG, or WebP required)"
        };
    }

    if (claimedMime) {
        const normalizedClaimed = claimedMime.toLowerCase().trim();
        if (!ALLOWED_MIME_TYPES.has(normalizedClaimed)) {
            return {
                valid: false,
                error: `Disallowed MIME type: ${claimedMime}`
            };
        }
        if (normalizedClaimed !== detectedMime) {
            return {
                valid: false,
                error: `MIME type mismatch: declared ${claimedMime} but detected ${detectedMime}`
            };
        }
    }

    return {
        valid: true,
        detectedMime
    };
}

/**
 * Decodes, validates structure, strips EXIF/IPTC metadata, and canonically re-encodes images.
 * Neutralizes polyglot payloads and mitigates decompression bombs.
 * @param {Buffer} buffer - Input image buffer
 * @param {Object} [options] - Sanitization options
 * @param {number} [options.maxDimension] - Max width or height
 * @param {number} [options.maxPixels] - Max total pixel count
 * @param {boolean} [options.resizeToSquare] - Crop/fit to square (e.g. for avatars)
 * @returns {Promise<{ buffer: Buffer, mimeType: string, width: number, height: number, size: number, format: string }>}
 */
async function sanitizeImage(buffer, options = {}) {
    const maxDimension = options.maxDimension || DEFAULT_MAX_DIMENSION;
    const maxPixels = options.maxPixels || DEFAULT_MAX_PIXELS;

    const image = sharp(buffer, {
        failOnError: true,
        limitInputPixels: maxPixels
    });

    let metadata;
    try {
        metadata = await image.metadata();
    } catch (err) {
        if (err.message && (err.message.includes("pixel") || err.message.includes("limit"))) {
            throw new Error(`Image resolution exceeds maximum allowed limit (${maxPixels} pixels)`);
        }
        throw new Error("Malformed or unreadable image file");
    }

    if (!metadata.width || !metadata.height) {
        throw new Error("Unable to determine image dimensions");
    }

    const totalPixels = metadata.width * metadata.height;
    if (totalPixels > maxPixels) {
        throw new Error(`Image resolution exceeds maximum allowed limit (${maxPixels} pixels)`);
    }

    if (!["jpeg", "png", "webp"].includes(metadata.format)) {
        throw new Error(`Unsupported image format: ${metadata.format}`);
    }

    // Auto-orient based on EXIF before stripping metadata
    image.rotate();

    if (options.resizeToSquare) {
        image.resize(maxDimension, maxDimension, {
            fit: "cover",
            withoutEnlargement: false
        });
    } else if (metadata.width > maxDimension || metadata.height > maxDimension) {
        image.resize(maxDimension, maxDimension, {
            fit: "inside",
            withoutEnlargement: true
        });
    }

    // Canonically re-encode and strip EXIF / IPTC / XMP metadata (default Sharp behavior without .withMetadata())
    let mimeType = "image/jpeg";
    if (metadata.format === "jpeg") {
        image.jpeg({ quality: 85, mozjpeg: true });
        mimeType = "image/jpeg";
    } else if (metadata.format === "png") {
        image.png({ compressionLevel: 8, adaptiveFiltering: true });
        mimeType = "image/png";
    } else if (metadata.format === "webp") {
        image.webp({ quality: 85 });
        mimeType = "image/webp";
    }

    const sanitizedBuffer = await image.toBuffer();

    return {
        buffer: sanitizedBuffer,
        mimeType,
        width: metadata.width,
        height: metadata.height,
        size: sanitizedBuffer.length,
        format: metadata.format
    };
}

/**
 * Creates an Express middleware handler for secure multipart image uploads.
 * @param {string} fieldName - Form field name (e.g. 'img_proof', 'avatar', 'image')
 * @param {Object} [options] - Configuration options
 * @param {number} [options.fileSizeLimit=5242880] - Max file size in bytes
 * @param {boolean} [options.required=false] - Whether the file is strictly required
 * @param {string} [options.requiredMessage] - Error message if file is missing
 * @param {number} [options.maxDimension=4096] - Max width/height
 * @param {boolean} [options.resizeToSquare=false] - Fit to square
 * @returns {Function} Express middleware (req, res, next)
 */
function createUploadMiddleware(fieldName, options = {}) {
    const fileSizeLimit = options.fileSizeLimit || DEFAULT_MAX_FILE_SIZE;

    const upload = multer({
        storage: multer.memoryStorage(),
        limits: {
            fileSize: fileSizeLimit,
            files: 1
        },
        fileFilter: (req, file, cb) => {
            const mime = (file.mimetype || "").toLowerCase().trim();
            if (!ALLOWED_MIME_TYPES.has(mime)) {
                return cb(new Error("Only JPEG, PNG, and WebP images are allowed"), false);
            }
            cb(null, true);
        }
    });

    return (req, res, next) => {
        upload.single(fieldName)(req, res, async (err) => {
            if (err) {
                if (err instanceof multer.MulterError) {
                    if (err.code === "LIMIT_FILE_SIZE") {
                        const limitMsg = options.limitErrorMessage || "Image must be 5MB or smaller";
                        return res.status(400).json({
                            success: false,
                            message: limitMsg,
                            error: limitMsg,
                            statusCode: 400
                        });
                    }
                    return res.status(400).json({
                        success: false,
                        message: err.message,
                        error: err.message,
                        statusCode: 400
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: err.message || "Failed to upload image",
                    error: err.message || "Failed to upload image",
                    statusCode: 400
                });
            }

            if (!req.file) {
                if (options.required) {
                    const message = options.requiredMessage || `${fieldName} is required`;
                    return res.status(400).json({
                        success: false,
                        message,
                        error: message,
                        statusCode: 400
                    });
                }
                return next();
            }

            // Stage 2: In-Memory Signature Verification
            const sigCheck = verifyImageBuffer(req.file.buffer, req.file.mimetype);
            if (!sigCheck.valid) {
                return res.status(400).json({
                    success: false,
                    message: sigCheck.error,
                    error: sigCheck.error,
                    statusCode: 400
                });
            }

            // Stage 3 & 4: Sharp Decode, Bounds Enforcement & Sanitization
            try {
                const sanitized = await sanitizeImage(req.file.buffer, options);

                // Replace untrusted buffer with sanitized buffer
                req.file.buffer = sanitized.buffer;
                req.file.size = sanitized.size;
                req.file.mimetype = sanitized.mimeType;
                req.sanitizedImage = sanitized;

                next();
            } catch (sanitizeError) {
                return res.status(400).json({
                    success: false,
                    message: sanitizeError.message || "Malformed or unprocessable image",
                    error: sanitizeError.message || "Malformed or unprocessable image",
                    statusCode: 400
                });
            }
        });
    };
}

module.exports = {
    DEFAULT_MAX_FILE_SIZE,
    DEFAULT_MAX_DIMENSION,
    DEFAULT_MAX_PIXELS,
    ALLOWED_MIME_TYPES,
    detectImageMime,
    verifyImageBuffer,
    sanitizeImage,
    createUploadMiddleware
};
