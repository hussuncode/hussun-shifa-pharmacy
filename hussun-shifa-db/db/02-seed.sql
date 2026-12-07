-- Hussun-Shifa Pharmacy Starter Seed Data

-- ============================================================================
-- 1. CATEGORIES (12)
-- ============================================================================
INSERT INTO categories (category_id, name, description, img_url) VALUES
(1,  'Pain & Fever', 'Analgesics and antipyretics that relieve aches, inflammation, and fever.', 'images/1.jpeg'),
(2,  'Infections', 'Antimicrobials targeting bacteria, viruses, fungi, and parasites.', 'images/2.jpeg'),
(3,  'Cardiovascular', 'Medicines managing blood pressure, cholesterol, heart rhythm, and clotting.', 'images/3.jpeg'),
(4,  'Respiratory & Allergy', 'Bronchodilators, antihistamines, and inhalers for breathing and allergies.', 'images/4.jpeg'),
(5,  'Gastrointestinal', 'Acid-reducers, antiemetics, and digestive tract treatments.', 'images/5.jpeg'),
(6,  'Endocrine & Metabolic', 'Hormone therapies and blood sugar regulators.', 'images/6.jpeg'),
(7,  'Neurological & Psychiatric', 'Treatments for migraines, seizures, mood, anxiety, and sleep.', 'images/7.jpeg'),
(8,  'Dermatological, Ophthalmic & ENT', 'Topical creams, eye drops, ear drops, and nasal sprays.', 'images/8.jpeg'),
(9,  'Oncology & Immunosuppression', 'Targeted cancer therapies and immune-modulating agents.', 'images/9.jpeg'),
(10, 'Vitamins, Minerals & Supplements', 'Essential micronutrients for immunity, bone, and metabolic health.', 'images/10.jpeg'),
(11, 'Vaccines & Biologics', 'Immunizations and recombinant monoclonal antibody therapies.', 'images/11.jpeg'),
(12, 'First Aid & Medical Essentials', 'Oral rehydration, antiseptics, and home monitoring supplies.', 'images/12.jpeg');

-- ============================================================================
-- 2. MANUFACTURERS (6)
-- ============================================================================
INSERT INTO manufacturers (manufacturer_id, name, country, gmp_certified, contact_email) VALUES
(1, 'GSK Pakistan', 'Pakistan', TRUE, 'care@gsk.example.com'),
(2, 'Getz Pharma', 'Pakistan', TRUE, 'info@getzpharma.example.com'),
(3, 'Abbott Laboratories', 'USA', TRUE, 'support@abbott.example.com'),
(4, 'Novartis', 'Switzerland', TRUE, 'medical@novartis.example.com'),
(5, 'Pfizer', 'USA', TRUE, 'info@pfizer.example.com'),
(6, 'Sami Pharmaceuticals', 'Pakistan', TRUE, 'contact@samipharma.example.com');

-- ============================================================================
-- 3. MEDICINES (24 — 2 per category, with WHO ATC, DrugBank & PubChem IDs)
-- ============================================================================
INSERT INTO medicines (
    medicine_id, brand_name, generic_name, category_id, manufacturer_id,
    dosage_form, strength, unit_price, stock_quantity, requires_prescription,
    atc_code, drugbank_id, pubchem_cid, is_discontinued, sku
) VALUES
-- 1. Pain & Fever
(1,  'Panadol 500mg', 'Acetaminophen', 1, 1, 'tablet', '500 mg', 45.00, 320, FALSE, 'N02BE01', 'DB00316', 1983, FALSE, 'PAIN-001'),
(2,  'Brufen 400mg', 'Ibuprofen', 1, 3, 'tablet', '400 mg', 95.00, 210, FALSE, 'M01AE01', 'DB01050', 3672, FALSE, 'PAIN-002'),
-- 2. Infections
(3,  'Augmentin 625mg', 'Amoxicillin / Clavulanate', 2, 1, 'tablet', '625 mg', 420.00, 140, TRUE, 'J01CR02', 'DB01060', 33613, FALSE, 'INF-001'),
(4,  'Azomax 500mg', 'Azithromycin', 2, 6, 'capsule', '500 mg', 380.00, 115, TRUE, 'J01FA10', 'DB00207', 447043, FALSE, 'INF-002'),
-- 3. Cardiovascular
(5,  'Lipitor 20mg', 'Atorvastatin', 3, 5, 'tablet', '20 mg', 650.00, 95, TRUE, 'C10AA05', 'DB01076', 60823, FALSE, 'CV-001'),
(6,  'Plavix 75mg', 'Clopidogrel', 3, 2, 'tablet', '75 mg', 540.00, 88, TRUE, 'B01AC04', 'DB00758', 60606, FALSE, 'CV-002'),
-- 4. Respiratory & Allergy
(7,  'Ventolin Inhaler', 'Salbutamol', 4, 1, 'inhaler', '100 mcg', 520.00, 75, TRUE, 'R03AC02', 'DB01001', 2083, FALSE, 'RESP-001'),
(8,  'Zyrtec 10mg', 'Cetirizine', 4, 1, 'tablet', '10 mg', 160.00, 260, FALSE, 'R06AE07', 'DB00341', 2678, FALSE, 'RESP-002'),
-- 5. Gastrointestinal
(9,  'Risek 20mg', 'Omeprazole', 5, 2, 'capsule', '20 mg', 290.00, 190, FALSE, 'A02BC01', 'DB00338', 4594, FALSE, 'GI-001'),
(10, 'Zofran 4mg', 'Ondansetron', 5, 4, 'tablet', '4 mg', 340.00, 105, TRUE, 'A04AA01', 'DB00904', 4595, FALSE, 'GI-002'),
-- 6. Endocrine & Metabolic
(11, 'Glucophage 500mg', 'Metformin', 6, 3, 'tablet', '500 mg', 210.00, 240, TRUE, 'A10BA02', 'DB00331', 4091, FALSE, 'ENDO-001'),
(12, 'Thyronorm 50mcg', 'Levothyroxine', 6, 3, 'tablet', '50 mcg', 310.00, 130, TRUE, 'H03AA01', 'DB00451', 5819, FALSE, 'ENDO-002'),
-- 7. Neurological & Psychiatric
(13, 'Zoloft 50mg', 'Sertraline', 7, 5, 'tablet', '50 mg', 490.00, 80, TRUE, 'N06AB06', 'DB01104', 68617, FALSE, 'NEUR-001'),
(14, 'Imigran 50mg', 'Sumatriptan', 7, 1, 'tablet', '50 mg', 620.00, 60, TRUE, 'N02CC01', 'DB00669', 5358, FALSE, 'NEUR-002'),
-- 8. Dermatological, Ophthalmic & ENT
(15, 'Hydrocort 1% Cream', 'Hydrocortisone', 8, 6, 'cream', '1%', 180.00, 150, FALSE, 'D07AA02', 'DB00741', 5754, FALSE, 'DERM-001'),
(16, 'Tobrex Eye Drops', 'Tobramycin', 8, 4, 'drops', '0.3%', 390.00, 90, TRUE, 'S01AA12', 'DB00684', 36294, FALSE, 'DERM-002'),
-- 9. Oncology & Immunosuppression
(17, 'Glivec 400mg', 'Imatinib', 9, 4, 'tablet', '400 mg', 4800.00, 20, TRUE, 'L01EA01', 'DB00619', 5291, FALSE, 'ONC-001'),
(18, 'Nolvadex 20mg', 'Tamoxifen', 9, 5, 'tablet', '20 mg', 1250.00, 35, TRUE, 'L02BA01', 'DB00675', 2733526, FALSE, 'ONC-002'),
-- 10. Vitamins, Minerals & Supplements
(19, 'SunnyD 200,000 IU', 'Cholecalciferol (Vitamin D3)', 10, 2, 'capsule', '200000 IU', 350.00, 180, FALSE, 'A11CC05', 'DB00169', 5280795, FALSE, 'VIT-001'),
(20, 'Fefol Vit', 'Ferrous Sulfate / Folic Acid', 10, 1, 'capsule', '150 mg', 260.00, 210, FALSE, 'B03AD03', 'DB00158', 135398658, FALSE, 'VIT-002'),
-- 11. Vaccines & Biologics
(21, 'Influvac Tetra', 'Influenza Vaccine (Inactivated)', 11, 3, 'injection', '0.5 mL', 2400.00, 45, TRUE, 'J07BB02', 'DB14515', NULL, FALSE, 'BIO-001'),
(22, 'Humira 40mg', 'Adalimumab', 11, 3, 'injection', '40 mg/0.4 mL', 18500.00, 12, TRUE, 'L04AB04', 'DB00051', NULL, FALSE, 'BIO-002'),
-- 12. First Aid & Medical Essentials
(23, 'Pedialyte ORS', 'Oral Rehydration Salts', 12, 3, 'sachet', '20.5 g', 65.00, 400, FALSE, 'A07CA', NULL, NULL, FALSE, 'AID-001'),
(24, 'FreeStyle Test Strips', 'Blood Glucose Test Strips (50s)', 12, 3, 'device', '50 strips', 2950.00, 55, FALSE, NULL, NULL, NULL, FALSE, 'AID-002');

-- ============================================================================
-- 4. MOLECULAR TARGETS (Bioinformatics — UniProt & Gene Symbols)
-- ============================================================================
INSERT INTO molecular_targets (target_id, gene_symbol, protein_name, uniprot_id, pathway, organism) VALUES
(1,  'PTGS2',  'Prostaglandin G/H synthase 2 (COX-2)', 'P35354', 'Arachidonic acid metabolism', 'Homo sapiens'),
(2,  'HMGCR',  '3-hydroxy-3-methylglutaryl-CoA reductase', 'P04035', 'Cholesterol biosynthesis', 'Homo sapiens'),
(3,  'P2RY12', 'P2Y purinoceptor 12', 'Q9H244', 'Platelet aggregation', 'Homo sapiens'),
(4,  'ADRB2',  'Beta-2 adrenergic receptor', 'P07550', 'cAMP signaling / bronchodilation', 'Homo sapiens'),
(5,  'HRH1',   'Histamine H1 receptor', 'P35367', 'Histamine / allergy signaling', 'Homo sapiens'),
(6,  'ATP4A',  'Potassium-transporting ATPase alpha chain 1', 'P20648', 'Gastric acid secretion', 'Homo sapiens'),
(7,  'SLC6A4', 'Sodium-dependent serotonin transporter (SERT)', 'P31645', 'Serotonergic synapse', 'Homo sapiens'),
(8,  'ABL1',   'Tyrosine-protein kinase ABL1 (BCR-ABL)', 'P00519', 'Chronic myeloid leukemia signaling', 'Homo sapiens'),
(9,  'ESR1',   'Estrogen receptor alpha', 'P03372', 'Estrogen signaling pathway', 'Homo sapiens'),
(10, 'TNF',    'Tumor necrosis factor alpha', 'P01375', 'TNF / inflammatory cytokine signaling', 'Homo sapiens');

-- ============================================================================
-- 5. MEDICINE <-> MOLECULAR TARGET LINKS
-- ============================================================================
INSERT INTO medicine_targets (medicine_id, target_id, action_type, mechanism_of_action) VALUES
(1,  1,  'inhibitor',  'Inhibits central COX-2 activity to reduce prostaglandin synthesis and fever.'),
(2,  1,  'inhibitor',  'Reversibly inhibits COX-1/COX-2 enzymes, lowering pain and inflammation.'),
(5,  2,  'inhibitor',  'Competitively inhibits HMG-CoA reductase, lowering LDL cholesterol.'),
(6,  3,  'antagonist', 'Irreversibly blocks platelet P2Y12 receptors to prevent blood clots.'),
(7,  4,  'agonist',    'Activates beta-2 adrenergic receptors to relax bronchial smooth muscle.'),
(8,  5,  'antagonist', 'Selectively blocks peripheral H1 histamine receptors to relieve allergy symptoms.'),
(9,  6,  'inhibitor',  'Covalently inhibits the gastric H+/K+ ATPase proton pump.'),
(13, 7,  'inhibitor',  'Selectively inhibits serotonin reuptake via SERT in the CNS.'),
(17, 8,  'inhibitor',  'Inhibits the constitutively active BCR-ABL tyrosine kinase.'),
(18, 9,  'modulator',  'Selective estrogen receptor modulator (SERM) blocking breast tissue ESR1.'),
(22, 10, 'binder',     'Human monoclonal antibody that binds and neutralizes TNF-alpha.');

-- ============================================================================
-- 6. DRUG-DRUG INTERACTIONS (medicine_a_id < medicine_b_id)
-- ============================================================================
INSERT INTO drug_interactions (medicine_a_id, medicine_b_id, severity, clinical_effect) VALUES
(2,  6,  'severe',   'Ibuprofen + Clopidogrel significantly increases gastrointestinal bleeding risk.'),
(6,  9,  'severe',   'Omeprazole inhibits CYP2C19, reducing activation and effectiveness of Clopidogrel.'),
(2,  13, 'moderate', 'NSAIDs combined with SSRIs (Sertraline) elevate the risk of GI bleeding.'),
(13, 14, 'moderate', 'Sertraline + Sumatriptan carries a rare risk of serotonin syndrome.'),
(13, 18, 'moderate', 'Sertraline may mildly reduce CYP2D6-mediated activation of Tamoxifen.');

-- ============================================================================
-- 7. PHARMACOGENOMICS (Gene-Drug Dosing Rules)
-- ============================================================================
INSERT INTO pharmacogenomics (medicine_id, gene_symbol, variant_allele, phenotype, dosing_recommendation) VALUES
(6,  'CYP2C19', 'CYP2C19*2',  'Poor Metabolizer', 'Avoid Clopidogrel; consider alternative antiplatelet therapy (e.g., prasugrel or ticagrelor).'),
(9,  'CYP2C19', 'CYP2C19*17', 'Ultrarapid Metabolizer', 'Consider increasing Omeprazole starting dose by 50-100% for H. pylori or severe GERD.'),
(5,  'SLCO1B1', 'SLCO1B1*5',  'Decreased Function', 'Higher myopathy risk with Atorvastatin; consider lower dose or alternative statin.'),
(18, 'CYP2D6',  'CYP2D6*4',   'Poor Metabolizer', 'Reduced endoxifen formation; consider aromatase inhibitor or higher Tamoxifen monitoring.'),
(2,  'CYP2C9',  'CYP2C9*3',   'Poor Metabolizer', 'Initiate Ibuprofen at 25-50% of lowest recommended dose due to prolonged half-life.');

-- ============================================================================
-- 8. SAMPLE CUSTOMERS, PRESCRIPTIONS & ORDERS
-- ============================================================================
INSERT INTO customers (customer_id, full_name, email, phone, city, allergies) VALUES
(1, 'Ayesha Siddiqui', 'ayesha@example.com', '+92-300-1112233', 'Lahore', 'Penicillin'),
(2, 'Bilal Ahmed',     'bilal@example.com',  '+92-321-4445566', 'Karachi', NULL),
(3, 'Zainab Tariq',    'zainab@example.com', '+92-333-7778899', 'Islamabad', 'Sulfonamides');

INSERT INTO prescriptions (prescription_id, customer_id, doctor_name, issued_at, notes, status) VALUES
(1, 2, 'Dr. Kamran Malik (Cardiologist)', NOW() - INTERVAL '3 days', 'Daily lipid and antiplatelet therapy.', 'filled'),
(2, 3, 'Dr. Hina Farooq (Pulmonologist)', NOW() - INTERVAL '1 day',  'Use inhaler PRN for wheezing.', 'active');

INSERT INTO orders (order_id, customer_id, prescription_id, status, ordered_at, delivered_at, delivery_fee) VALUES
(1, 2, 1,    'delivered', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day', 150.00),
(2, 1, NULL, 'pending',   NOW() - INTERVAL '3 hours', NULL,                    150.00),
(3, 3, 2,    'confirmed', NOW() - INTERVAL '1 hour',  NULL,                    150.00);

INSERT INTO order_items (order_id, medicine_id, quantity, unit_price) VALUES
(1, 5, 1, 650.00),
(1, 6, 1, 540.00),
(2, 1, 2, 45.00),
(2, 8, 1, 160.00),
(3, 7, 1, 520.00),
(3, 19, 1, 350.00);

-- ============================================================================
-- 9. SYNC IDENTITY SEQUENCES AFTER EXPLICIT ID INSERTS
-- ============================================================================
SELECT setval(pg_get_serial_sequence('categories', 'category_id'), (SELECT MAX(category_id) FROM categories));
SELECT setval(pg_get_serial_sequence('manufacturers', 'manufacturer_id'), (SELECT MAX(manufacturer_id) FROM manufacturers));
SELECT setval(pg_get_serial_sequence('medicines', 'medicine_id'), (SELECT MAX(medicine_id) FROM medicines));
SELECT setval(pg_get_serial_sequence('molecular_targets', 'target_id'), (SELECT MAX(target_id) FROM molecular_targets));
SELECT setval(pg_get_serial_sequence('customers', 'customer_id'), (SELECT MAX(customer_id) FROM customers));
SELECT setval(pg_get_serial_sequence('prescriptions', 'prescription_id'), (SELECT MAX(prescription_id) FROM prescriptions));
SELECT setval(pg_get_serial_sequence('orders', 'order_id'), (SELECT MAX(order_id) FROM orders));
