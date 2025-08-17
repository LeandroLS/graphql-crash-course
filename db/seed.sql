-- Insert authors
INSERT INTO authors (name, verified) VALUES
('mario', true),
('yoshi', false),
('peach', true);

-- Insert games
INSERT INTO games (title, platform) VALUES
('Zelda, Tears of the Kingdom', ARRAY['Switch']),
('Final Fantasy 7 Remake', ARRAY['PS5', 'Xbox']),
('Elden Ring', ARRAY['PS5', 'Xbox', 'PC']),
('Mario Kart', ARRAY['Switch']),
('Pokemon Scarlet', ARRAY['PS5', 'Xbox', 'PC']);

-- Insert reviews
INSERT INTO reviews (rating, content, author_id, game_id) VALUES
(9, 'lorem ipsum', 1, 2),
(10, 'lorem ipsum', 2, 1),
(7, 'lorem ipsum', 3, 3),
(5, 'lorem ipsum', 2, 4),
(8, 'lorem ipsum', 2, 5),
(7, 'lorem ipsum', 1, 2),
(10, 'lorem ipsum', 3, 1);