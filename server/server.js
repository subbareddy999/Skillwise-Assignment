const express = require('express');
const cors = require('cors');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const { Parser } = require('json2csv');
const db = require('./database');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'uploads/' });


if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}


app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});


app.get('/api/products/search', (req, res) => {
    const { name } = req.query;
    const sql = "SELECT * FROM products WHERE name LIKE ?";
    db.all(sql, [`%${name}%`], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/products/import', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }

    const results = [];
    let addedCount = 0;
    let skippedCount = 0;

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {

            for (const row of results) {

                if (!row.name) continue;
                const exists = await new Promise((resolve) => {
                    db.get("SELECT id FROM products WHERE name = ?", [row.name], (err, row) => resolve(row));
                });

                if (exists) {
                    skippedCount++;
                } else {

                    const stock = row.stock ? parseInt(row.stock) : 0;
                    const unit = row.unit || 'Piece';
                    const category = row.category || 'Uncategorized';
                    const brand = row.brand || 'Generic';
                    const status = row.status || (stock > 0 ? 'In Stock' : 'Out of Stock');
                    const image = row.image || '';

                    db.run(
                        `INSERT INTO products (name, unit, category, brand, stock, status, image) VALUES (?,?,?,?,?,?,?)`,
                        [row.name, unit, category, brand, stock, status, image]
                    );
                    addedCount++;
                }
            }

            fs.unlinkSync(req.file.path);
            res.json({ added: addedCount, skipped: skippedCount });
        });
});


app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const { name, stock, category, brand, status, unit } = req.body;
    const changedBy = "Admin";


    db.get("SELECT stock FROM products WHERE id = ?", [id], (err, oldRow) => {
        if (err || !oldRow) return res.status(404).json({ error: "Product not found" });

        const oldStock = oldRow.stock;
        const newStock = parseInt(stock);


        db.run(
            `UPDATE products SET name=?, stock=?, category=?, brand=?, status=?, unit=? WHERE id=?`,
            [name, newStock, category, brand, status, unit, id],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });


                if (oldStock !== newStock) {
                    db.run(
                        `INSERT INTO inventory_logs (productId, oldStock, newStock, changedBy) VALUES (?, ?, ?, ?)`,
                        [id, oldStock, newStock, changedBy]
                    );
                }
                res.json({ message: "Updated successfully" });
            }
        );
    });
});

app.get('/api/products/:id/history', (req, res) => {
    const { id } = req.params;
    db.all(
        "SELECT * FROM inventory_logs WHERE productId = ? ORDER BY timestamp DESC",
        [id],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        }
    );
});

app.get('/api/products/export', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        if (rows.length === 0) {
            return res.status(404).send("No data to export");
        }

        try {
            const fields = ['id', 'name', 'unit', 'category', 'brand', 'stock', 'status'];
            const json2csvParser = new Parser({ fields });
            const csv = json2csvParser.parse(rows);

            res.header('Content-Type', 'text/csv');
            res.attachment('inventory.csv');
            return res.send(csv);
        } catch (error) {
            return res.status(500).json({ error: "CSV generation failed" });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
