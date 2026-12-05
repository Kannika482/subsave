CREATE DATABASE IF NOT EXISTS subsave CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE subsave;

CREATE TABLE IF NOT EXISTS subscriptions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    cost DECIMAL(10,2) NOT NULL,
    cycle ENUM('weekly','monthly','yearly') NOT NULL DEFAULT 'monthly',
    renewal_date DATE NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'Other',
    active TINYINT(1) NOT NULL DEFAULT 1,
    uses_this_cycle INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional sample rows. Uncomment to load sample data once.
-- INSERT INTO subscriptions (name,cost,cycle,renewal_date,category,uses_this_cycle) VALUES
-- ('Netflix',649,'monthly',DATE_ADD(CURDATE(), INTERVAL 3 DAY),'Entertainment',12),
-- ('Spotify',119,'monthly',DATE_ADD(CURDATE(), INTERVAL 8 DAY),'Music',2),
-- ('Amazon Prime',1499,'yearly',DATE_ADD(CURDATE(), INTERVAL 20 DAY),'Entertainment',0),
-- ('Coursera Plus',4999,'yearly',DATE_ADD(CURDATE(), INTERVAL 15 DAY),'Education',0);
