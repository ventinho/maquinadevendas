-- Starting tabs for the two new niches (separate migration: a new enum value is usable only after its own commit).
INSERT INTO "CategoryTab" ("id", "niche", "slug", "name", "sortOrder") VALUES
  ('tab_pets_dog_training', 'PETS', 'dog-training', 'Dog training', 0),
  ('tab_pets_care_guides', 'PETS', 'pet-care-guides', 'Pet care & behaviour guides', 1),
  ('tab_pets_courses', 'PETS', 'pet-courses', 'Pet courses', 2),
  ('tab_lang_apps', 'LANGUAGES', 'language-apps', 'Language apps & software', 0),
  ('tab_lang_courses', 'LANGUAGES', 'language-courses', 'Language courses', 1),
  ('tab_lang_guides', 'LANGUAGES', 'study-guides', 'Phrasebooks & study guides', 2)
ON CONFLICT ("niche", "slug") DO NOTHING;
