USE vacations;

DROP TABLE IF EXISTS likes;
DROP TABLE IF EXISTS vacations;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user'
);

CREATE TABLE vacations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  destination VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  price DECIMAL(8,2) NOT NULL,
  image_file_name VARCHAR(255) NOT NULL
);

CREATE TABLE likes (
  user_id INT NOT NULL,
  vacation_id INT NOT NULL,
  PRIMARY KEY (user_id, vacation_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vacation_id) REFERENCES vacations(id) ON DELETE CASCADE
);

INSERT INTO vacations (destination, description, start_date, end_date, price, image_file_name) VALUES
('Rome, Italy', 'Colosseum, the Vatican and fountains: a week discovering the eternal city and its cuisine.', DATE_ADD(CURDATE(), INTERVAL -60 DAY), DATE_ADD(CURDATE(), INTERVAL -53 DAY), 1450.00, 'rome.jpg'),
('Lisbon, Portugal', 'Yellow trams, colorful neighborhoods and custard tarts along the Tagus river.', DATE_ADD(CURDATE(), INTERVAL -40 DAY), DATE_ADD(CURDATE(), INTERVAL -33 DAY), 1190.00, 'lisbon.jpg'),
('Dubai, United Arab Emirates', 'Skyscrapers, desert and beaches: a modern and sunny getaway.', DATE_ADD(CURDATE(), INTERVAL -7 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 3200.00, 'dubai.jpg'),
('Prague, Czech Republic', 'Charles Bridge, the old town and a fairy-tale atmosphere.', DATE_ADD(CURDATE(), INTERVAL -3 DAY), DATE_ADD(CURDATE(), INTERVAL 21 DAY), 1380.00, 'prague.jpg'),
('Paris, France', 'Eiffel Tower, museums and walks along the Seine for a romantic escape.', DATE_ADD(CURDATE(), INTERVAL 20 DAY), DATE_ADD(CURDATE(), INTERVAL 27 DAY), 1750.00, 'paris.jpg'),
('Barcelona, Spain', 'Gaudi architecture, beaches and tapas in a vibrant city.', DATE_ADD(CURDATE(), INTERVAL 40 DAY), DATE_ADD(CURDATE(), INTERVAL 47 DAY), 1320.00, 'barcelona.jpg'),
('Athens, Greece', 'The Acropolis, Plaka alleys and Greek food at the foot of ancient sites.', DATE_ADD(CURDATE(), INTERVAL 55 DAY), DATE_ADD(CURDATE(), INTERVAL 62 DAY), 1280.00, 'athens.jpg'),
('Amsterdam, Netherlands', 'Canals, museums and bikes: a city on a human scale.', DATE_ADD(CURDATE(), INTERVAL 70 DAY), DATE_ADD(CURDATE(), INTERVAL 77 DAY), 1560.00, 'amsterdam.jpg'),
('New York, United States', 'Times Square, Central Park and Brooklyn: the city that never sleeps.', DATE_ADD(CURDATE(), INTERVAL 90 DAY), DATE_ADD(CURDATE(), INTERVAL 98 DAY), 4100.00, 'newyork.jpg'),
('Tokyo, Japan', 'Temples, futuristic districts and unique cuisine in the heart of Japan.', DATE_ADD(CURDATE(), INTERVAL 110 DAY), DATE_ADD(CURDATE(), INTERVAL 120 DAY), 5400.00, 'tokyo.jpg'),
('Marrakech, Morocco', 'Medina, souks and gardens: a total change of scenery a few hours away by plane.', DATE_ADD(CURDATE(), INTERVAL 130 DAY), DATE_ADD(CURDATE(), INTERVAL 137 DAY), 1090.00, 'marrakech.jpg'),
('Bali, Indonesia', 'Rice terraces, temples and paradise beaches for a true relaxing break.', DATE_ADD(CURDATE(), INTERVAL 150 DAY), DATE_ADD(CURDATE(), INTERVAL 161 DAY), 4650.00, 'bali.jpg');

INSERT INTO users (first_name, last_name, email, password, role) VALUES
('Admin', 'Manager', 'admin@vacations.com', '$2b$10$/UBVjQF5ym/qBecgJD4aTOBumEJYLaXUz9jFBziSDhO4BwmE4vbHG', 'admin'),
('Sarah', 'Cohen', 'user@vacations.com', '$2b$10$AvRQQdCBZFR7.LkBlOHXXenCijVhTdYlHMLzPpg66YfpQYT/c.pz6', 'user');
-- Demo users (password for all: user1234) and demo likes for the report
INSERT INTO users (first_name, last_name, email, password, role) VALUES
('David', 'Levi', 'david@vacations.com', '$2b$10$AvRQQdCBZFR7.LkBlOHXXenCijVhTdYlHMLzPpg66YfpQYT/c.pz6', 'user'),
('Maya', 'Katz', 'maya@vacations.com', '$2b$10$AvRQQdCBZFR7.LkBlOHXXenCijVhTdYlHMLzPpg66YfpQYT/c.pz6', 'user'),
('Noam', 'Peretz', 'noam@vacations.com', '$2b$10$AvRQQdCBZFR7.LkBlOHXXenCijVhTdYlHMLzPpg66YfpQYT/c.pz6', 'user');

INSERT INTO likes (user_id, vacation_id) VALUES
(3, 5), (3, 10), (3, 12), (3, 9),
(4, 5), (4, 12), (4, 6),
(5, 12), (5, 1), (5, 10);