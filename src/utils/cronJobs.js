const cron = require('node-cron');
const pool = require('../db');

const startHighUrgencyReminders = () => {
    cron.schedule('0 8 * * *', async () => {
        console.log('Running high urgency complaint reminders check...');

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            const query = `
                SELECT 
                    cr.organization_id, 
                    cr.complaint_id, 
                    c.title,
                    c.status,
                    (CURRENT_DATE - CAST(cr.created_at AS DATE)) as days_elapsed
                FROM complaint_report cr
                JOIN complaint c ON cr.complaint_id = c.complaint_id
                WHERE c.priority = 'High'
                AND cr.report_status = 'Pending'
                AND c.status != 'Neglected'
                AND c.status != 'Resolved'
                AND c.status != 'Declined'
                AND (CURRENT_DATE - CAST(cr.created_at AS DATE)) >= 2
            `;

            const { rows: alerts } = await pool.query(query);

            if (alerts.length === 0) {
                console.log('No high urgency complaints pending for reminders.');
                await client.query("COMMIT");
                return;
            }

            console.log(`Found ${alerts.length} high priority complaints for reminders/neglected status.`);

            
            for (const alert of alerts) {
                const message = `Reminder: High priority complaint "${alert.title}" is pending. Please review it immediately.`;

              
                await client.query(
                    `INSERT INTO notification (user_id, complaint_id, type, message, is_read)
                     VALUES ($1, $2, 'high_urgency_reminder', $3, false)`,
                    [alert.organization_id, alert.complaint_id, message]
                );

                if (alert.days_elapsed >= 2) {
                    await client.query(
                        `UPDATE complaint 
                         SET status = 'Neglected'
                         WHERE complaint_id = $1
                         AND status != 'Resolved'
                         AND status != 'Declined'`,
                        [alert.complaint_id]
                    );

                    const neglectMessage = `ALERT: Your complaint "${alert.title}" has been marked as NEGLECTED due to extended lack of response from the organization.`;
                    
                    const userResult = await client.query(
                        `SELECT user_id FROM complaint WHERE complaint_id = $1`,
                        [alert.complaint_id]
                    );

                    if (userResult.rows.length > 0) {
                        await client.query(
                            `INSERT INTO notification (user_id, complaint_id, type, message, is_read)
                             VALUES ($1, $2, 'complaint_neglected', $3, false)`,
                            [userResult.rows[0].user_id, alert.complaint_id, neglectMessage]
                        );
                    }

                    console.log(`Complaint ${alert.complaint_id} marked as NEGLECTED`);
                }

                console.log(`Notification sent to Organization ${alert.organization_id} for complaint ${alert.complaint_id}`);
            }

            await client.query("COMMIT");

        } catch (error) {
            await client.query("ROLLBACK");
            console.error('Error in high urgency reminder job:', error);
        } finally {
            client.release();
        }
    });

    console.log('Scheduled High Urgency Reminder job (Daily at 8:00 AM)');
};

module.exports = { startHighUrgencyReminders };
