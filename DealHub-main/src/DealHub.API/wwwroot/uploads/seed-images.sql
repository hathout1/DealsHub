-- SQL Script to update existing users and offers with sample images
-- Run this in SQL Server Management Studio or via sqlcmd

-- Update Users with profile images (cycling through 5 images)
UPDATE AspNetUsers 
SET ProfileImageUrl = '/uploads/profiles/user' + CAST(((Id % 5) + 1) AS VARCHAR(1)) + '.jpg'
WHERE ProfileImageUrl IS NULL OR ProfileImageUrl = '';

-- Update all users to have a profile image
UPDATE AspNetUsers 
SET ProfileImageUrl = CASE 
    WHEN Id % 5 = 0 THEN '/uploads/profiles/user5.jpg'
    WHEN Id % 5 = 1 THEN '/uploads/profiles/user1.jpg'
    WHEN Id % 5 = 2 THEN '/uploads/profiles/user2.jpg'
    WHEN Id % 5 = 3 THEN '/uploads/profiles/user3.jpg'
    WHEN Id % 5 = 4 THEN '/uploads/profiles/user4.jpg'
    ELSE '/uploads/profiles/user1.jpg'
END;

-- Update Offers with offer images (cycling through 5 images)
UPDATE Offers 
SET ImageUrls = CASE 
    WHEN Id % 5 = 0 THEN '/uploads/offers/offer5.jpg'
    WHEN Id % 5 = 1 THEN '/uploads/offers/offer1.jpg'
    WHEN Id % 5 = 2 THEN '/uploads/offers/offer2.jpg'
    WHEN Id % 5 = 3 THEN '/uploads/offers/offer3.jpg'
    WHEN Id % 5 = 4 THEN '/uploads/offers/offer4.jpg'
    ELSE '/uploads/offers/offer1.jpg'
END
WHERE ImageUrls IS NULL OR ImageUrls = '';

-- For offers with multiple images, update those with comma-separated list
UPDATE Offers 
SET ImageUrls = '/uploads/offers/offer1.jpg,/uploads/offers/offer2.jpg,/uploads/offers/offer3.jpg'
WHERE Id = 1;

-- Verify the updates
SELECT Id, Email, FirstName, LastName, ProfileImageUrl FROM AspNetUsers;
SELECT Id, Title, ImageUrls FROM Offers;
