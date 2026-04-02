const cron = require('node-cron');
const pool = require('../db');

const startHighUrgencyReminders = () => {
    cron.schedule('0 8 * * *', async () => {
        console.log('Running high urgency complaint reminders check...');

        try {
            const query = `
                SELECT 
                    cr.organization_id, 
                    cr.complaint_id, 
                    c.title,
                    (CURRENT_DATE - CAST(cr.created_at AS DATE)) as days_elapsed
                FROM complaint_report cr
                JOIN complaint c ON cr.complaint_id = c.complaint_id
                WHERE c.priority = 'High'
                AND cr.report_status = 'Pending'
                AND (CURRENT_DATE - CAST(cr.created_at AS DATE)) >= 2
                AND (CURRENT_DATE - CAST(cr.created_at AS DATE)) % 2 = 0
            `;

            const { rows: alerts } = await pool.query(query);

            if (alerts.length === 0) {
                console.log('No high urgency complaints pending for reminders.');
                return;
            }

            console.log(`Found ${alerts.length} high priority complaints for remidners.`);

            // Insert notifications for each organization
            for (const alert of alerts) {
                const message = `Reminder: High priority complaint "${alert.title}" is pending. Please review it immediately.`;

                await pool.query(
                    `INSERT INTO notification (user_id, complaint_id, type, message, is_read)
                     VALUES ($1, $2, 'high_urgency_reminder', $3, false)`,
                    [alert.organization_id, alert.complaint_id, message]
                );

                console.log(`Notification sent to Organization ${alert.organization_id} for complaint ${alert.complaint_id}`);
            }

        } catch (error) {
            console.error('Error in high urgency reminder job:', error);
        }
    });

    console.log('Scheduled High Urgency Reminder job (Daily at 8:00 AM)');
};

module.exports = { startHighUrgencyReminders };
