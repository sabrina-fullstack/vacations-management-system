-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: vacations
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `user_id` int NOT NULL,
  `vacation_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`vacation_id`),
  KEY `vacation_id` (`vacation_id`),
  CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `likes_ibfk_2` FOREIGN KEY (`vacation_id`) REFERENCES `vacations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES (5,1),(3,5),(4,5),(4,6),(3,9),(3,10),(5,10),(3,12),(4,12),(5,12);
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'user',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin','Manager','admin@vacations.com','$2b$10$/UBVjQF5ym/qBecgJD4aTOBumEJYLaXUz9jFBziSDhO4BwmE4vbHG','admin'),(2,'Sarah','Cohen','user@vacations.com','$2b$10$AvRQQdCBZFR7.LkBlOHXXenCijVhTdYlHMLzPpg66YfpQYT/c.pz6','user'),(3,'David','Levi','david@vacations.com','$2b$10$AvRQQdCBZFR7.LkBlOHXXenCijVhTdYlHMLzPpg66YfpQYT/c.pz6','user'),(4,'Maya','Katz','maya@vacations.com','$2b$10$AvRQQdCBZFR7.LkBlOHXXenCijVhTdYlHMLzPpg66YfpQYT/c.pz6','user'),(5,'Noam','Peretz','noam@vacations.com','$2b$10$AvRQQdCBZFR7.LkBlOHXXenCijVhTdYlHMLzPpg66YfpQYT/c.pz6','user');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vacations`
--

DROP TABLE IF EXISTS `vacations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vacations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `price` decimal(8,2) NOT NULL,
  `image_file_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vacations`
--

LOCK TABLES `vacations` WRITE;
/*!40000 ALTER TABLE `vacations` DISABLE KEYS */;
INSERT INTO `vacations` VALUES (1,'Rome, Italy','Colosseum, the Vatican and fountains: a week discovering the eternal city and its cuisine.','2026-10-20','2026-10-27',1450.00,'rome.jpg'),(2,'Lisbon, Portugal','Yellow trams, colorful neighborhoods and custard tarts along the Tagus river.','2026-11-09','2026-11-16',1190.00,'lisbon.jpg'),(3,'Dubai, United Arab Emirates','Skyscrapers, desert and beaches: a modern and sunny getaway.','2026-12-12','2027-01-18',3200.00,'dubai.jpg'),(4,'Prague, Czech Republic','Charles Bridge, the old town and a fairy-tale atmosphere.','2026-12-16','2027-01-09',1380.00,'prague.jpg'),(5,'Paris, France','Eiffel Tower, museums and walks along the Seine for a romantic escape.','2027-01-08','2027-01-15',1750.00,'paris.jpg'),(6,'Barcelona, Spain','Gaudi architecture, beaches and tapas in a vibrant city.','2027-01-28','2027-02-04',1320.00,'barcelona.jpg'),(7,'Athens, Greece','The Acropolis, Plaka alleys and Greek food at the foot of ancient sites.','2027-02-12','2027-02-19',1280.00,'athens.jpg'),(8,'Amsterdam, Netherlands','Canals, museums and bikes: a city on a human scale.','2027-02-27','2027-03-06',1560.00,'amsterdam.jpg'),(9,'New York, United States','Times Square, Central Park and Brooklyn: the city that never sleeps.','2027-03-19','2027-03-27',4100.00,'newyork.jpg'),(10,'Tokyo, Japan','Temples, futuristic districts and unique cuisine in the heart of Japan.','2027-04-08','2027-04-18',5400.00,'tokyo.jpg'),(11,'Marrakech, Morocco','Medina, souks and gardens: a total change of scenery a few hours away by plane.','2027-04-28','2027-05-05',1090.00,'marrakech.jpg'),(12,'Bali, Indonesia','Rice terraces, temples and paradise beaches for a true relaxing break.','2027-05-18','2027-05-29',4650.00,'bali.jpg');
/*!40000 ALTER TABLE `vacations` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-19 22:49:54
