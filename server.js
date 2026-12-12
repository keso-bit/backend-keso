const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Skill = require('./models/Skill');

// .env ფაილიდან გარემოს ცვლადების (environment variables) ჩატვირთვა
try {
    process.loadEnvFile();
} catch (error) {
    // თუ .env ფაილი არ არსებობს, გაგრძელდეს სისტემური ცვლადებით
}

const app = express();
const port = process.env.PORT || 3000;

const allowedOrigins = ['http://localhost:5173'];

// CORS middleware
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

// JSON მონაცემების მიღების (parsing) middleware
app.use(express.json());

// ლოგირების middleware (უნდა იყოს როუტების (routes) წინ)
app.use((req, res, next) => {
    const time = new Date().toISOString();
    console.log(`[${time}] Method: ${req.method} | URL: ${req.url}`);
    next();
});

// ==========================================
// საწყისი მონაცემები
// ==========================================

// მასწავლებლის მოცემული users მასივი (CRUD ოპერაციებისთვის)
// მომხმარებლის (Keso) საწყისი მონაცემები
let user = {
    name: "keso",
    age: 14,
    position: "developer"
};

// ==========================================
// 1. USERS CRUD ოპერაციები (მასწავლებლის დავალება)
// ==========================================
function handleUserError(res, error, fallbackMessage) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        const errors = error.errors
            ? Object.values(error.errors).map(e => e.message)
            : [error.message];

        return res.status(400).json({
            message: "ვალიდაციის შეცდომა",
            errors
        });
    }

    return res.status(500).json({
        message: fallbackMessage,
        error: error.message
    });
}

// GET: ყველა მომხმარებლის მიღება (ერთ ჯერზე მაქსიმუმ 20)
app.get('/users', async (req, res) => {
    try {
        const rawPage = parseInt(req.query.page, 10);
        const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

        const rawLimit = parseInt(req.query.limit, 10);
        const limit = Number.isNaN(rawLimit) || rawLimit < 1 ? 20 : Math.min(rawLimit, 20);

        const skip = (page - 1) * limit;

        const [users, totalUsers] = await Promise.all([
            User.find().skip(skip).limit(limit),
            User.countDocuments()
        ]);

        res.json({
            page,
            limit,
            totalUsers,
            totalPages: Math.ceil(totalUsers / limit),
            users
        });
    } catch (error) {
        res.status(500).json({
            message: "სერვერის შეცდომა მომხმარებლების წამოღებისას",
            error: error.message
        });
    }
});

// GET: კონკრეტული მომხმარებლის მიღება ID-ით
app.get('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "არასწორი ID ფორმატი" });
        }

        const foundUser = await User.findById(id);

        if (!foundUser) {
            return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
        }

        res.json(foundUser);
    } catch (error) {
        res.status(500).json({
            message: "სერვერის შეცდომა მომხმარებლის ძებნისას",
            error: error.message
        });
    }
});

// POST: ახალი მომხმარებლის დამატება ბაზაში
app.post('/users', async (req, res) => {
    try {
        const { firstName, lastName, age, position, email } = req.body || {};

        const newUser = await User.create({
            firstName,
            lastName,
            age,
            position,
            email
        });

        res.status(201).json({
            message: "მომხმარებელი წარმატებით დაემატა ბაზაში",
            user: newUser
        });
    } catch (error) {
        handleUserError(res, error, "სერვერის შეცდომა მომხმარებლის შენახვისას");
    }
});

// PUT: მომხმარებლის სრული განახლება ID-ით
app.put('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "არასწორი ID ფორმატი" });
        }

        const foundUser = await User.findById(id);

        if (!foundUser) {
            return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
        }

        const { firstName, lastName, age, position, email } = req.body || {};
        foundUser.firstName = firstName;
        foundUser.lastName = lastName;
        foundUser.age = age;
        foundUser.position = position;
        foundUser.email = email;

        const updatedUser = await foundUser.save();

        res.json({
            message: "მომხმარებელი წარმატებით განახლდა (PUT)",
            user: updatedUser
        });
    } catch (error) {
        handleUserError(res, error, "სერვერის შეცდომა მომხმარებლის განახლებისას");
    }
});

// DELETE: მომხმარებლის წაშლა ID-ით
app.delete('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "არასწორი ID ფორმატი" });
        }

        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
        }

        res.json({
            message: "მომხმარებელი წარმატებით წაიშალა",
            user: deletedUser
        });
    } catch (error) {
        res.status(500).json({
            message: "სერვერის შეცდომა მომხმარებლის წაშლისას",
            error: error.message
        });
    }
});

// ==========================================
// 2. PROJECTS და SKILLS CRUD ოპერაციები (MongoDB / Mongoose)
// ==========================================
function handleResourceError(res, error, fallbackMessage) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        const errors = error.errors
            ? Object.values(error.errors).map(e => e.message)
            : [error.message];

        return res.status(400).json({
            message: "ვალიდაციის შეცდომა",
            errors
        });
    }

    return res.status(500).json({
        message: fallbackMessage,
        error: error.message
    });
}

function isPlainObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * არეგისტრირებს სტანდარტულ Mongoose CRUD როუტებს (GET, GET/:id, POST, PUT, PATCH, DELETE)
 */
function registerCrudRoutes({
    basePath,
    Model,
    fields,
    singularKey,
    pluralKey,
    labels
}) {
    // GET: ყველა ჩანაწერის მიღება
    app.get(basePath, async (req, res) => {
        try {
            const items = await Model.find();
            res.json({
                total: items.length,
                [pluralKey]: items
            });
        } catch (error) {
            res.status(500).json({
                message: `სერვერის შეცდომა ${labels.genitivePlural} წამოღებისას`,
                error: error.message
            });
        }
    });

    // GET: კონკრეტული ჩანაწერის მიღება ID-ით
    app.get(`${basePath}/:id`, async (req, res) => {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ message: "არასწორი ID ფორმატი" });
            }

            const item = await Model.findById(id);

            if (!item) {
                return res.status(404).json({ message: `${labels.singular} ვერ მოიძებნა` });
            }

            res.json(item);
        } catch (error) {
            res.status(500).json({
                message: `სერვერის შეცდომა ${labels.genitiveSingular} ძებნისას`,
                error: error.message
            });
        }
    });

    // POST: ახალი ჩანაწერის დამატება ბაზაში
    app.post(basePath, async (req, res) => {
        try {
            if (!isPlainObject(req.body)) {
                return res.status(400).json({
                    message: "ვალიდაციის შეცდომა",
                    errors: ["მონაცემები უნდა გადმოიგზავნოს JSON ობიექტის სახით"]
                });
            }

            const payload = {};
            for (const field of fields) {
                payload[field] = req.body[field];
            }

            const createdItem = await Model.create(payload);

            res.status(201).json({
                message: `${labels.singular} წარმატებით დაემატა ბაზაში`,
                [singularKey]: createdItem
            });
        } catch (error) {
            handleResourceError(res, error, `სერვერის შეცდომა ${labels.genitiveSingular} შენახვისას`);
        }
    });

    // PUT: სრული განახლება ID-ით
    app.put(`${basePath}/:id`, async (req, res) => {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ message: "არასწორი ID ფორმატი" });
            }

            const item = await Model.findById(id);

            if (!item) {
                return res.status(404).json({ message: `${labels.singular} ვერ მოიძებნა` });
            }

            if (!isPlainObject(req.body)) {
                return res.status(400).json({
                    message: "ვალიდაციის შეცდომა",
                    errors: ["მონაცემები უნდა გადმოიგზავნოს JSON ობიექტის სახით"]
                });
            }

            for (const field of fields) {
                item[field] = req.body[field];
            }

            const updatedItem = await item.save();

            res.json({
                message: `${labels.singular} წარმატებით განახლდა (PUT)`,
                [singularKey]: updatedItem
            });
        } catch (error) {
            handleResourceError(res, error, `სერვერის შეცდომა ${labels.genitiveSingular} განახლებისას`);
        }
    });

    // PATCH: ნაწილობრივი განახლება ID-ით
    app.patch(`${basePath}/:id`, async (req, res) => {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ message: "არასწორი ID ფორმატი" });
            }

            const item = await Model.findById(id);

            if (!item) {
                return res.status(404).json({ message: `${labels.singular} ვერ მოიძებნა` });
            }

            if (!isPlainObject(req.body)) {
                return res.status(400).json({
                    message: "ვალიდაციის შეცდომა",
                    errors: ["მონაცემები უნდა გადმოიგზავნოს JSON ობიექტის სახით"]
                });
            }

            let hasUpdatableField = false;
            for (const field of fields) {
                if (Object.prototype.hasOwnProperty.call(req.body, field) && req.body[field] !== undefined) {
                    item[field] = req.body[field];
                    hasUpdatableField = true;
                }
            }

            if (!hasUpdatableField) {
                return res.status(400).json({
                    message: "ვალიდაციის შეცდომა",
                    errors: [`განახლებისთვის გადმოსცეთ მინიმუმ ერთი ველი: ${fields.join(', ')}`]
                });
            }

            const updatedItem = await item.save();

            res.json({
                message: `${labels.singular} წარმატებით განახლდა (PATCH)`,
                [singularKey]: updatedItem
            });
        } catch (error) {
            handleResourceError(res, error, `სერვერის შეცდომა ${labels.genitiveSingular} განახლებისას`);
        }
    });

    // DELETE: წაშლა ID-ით
    app.delete(`${basePath}/:id`, async (req, res) => {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ message: "არასწორი ID ფორმატი" });
            }

            const deletedItem = await Model.findByIdAndDelete(id);

            if (!deletedItem) {
                return res.status(404).json({ message: `${labels.singular} ვერ მოიძებნა` });
            }

            res.json({
                message: `${labels.singular} წარმატებით წაიშალა`,
                [singularKey]: deletedItem
            });
        } catch (error) {
            res.status(500).json({
                message: `სერვერის შეცდომა ${labels.genitiveSingular} წაშლისას`,
                error: error.message
            });
        }
    });
}

// Projects როუტები (/projects -> tasks კოლექცია)
registerCrudRoutes({
    basePath: '/projects',
    Model: Project,
    fields: ['name', 'description'],
    singularKey: 'project',
    pluralKey: 'projects',
    labels: {
        singular: 'პროექტი',
        genitiveSingular: 'პროექტის',
        genitivePlural: 'პროექტების'
    }
});

// Skills როუტები (/skills -> skills კოლექცია)
registerCrudRoutes({
    basePath: '/skills',
    Model: Skill,
    fields: ['name', 'level'],
    singularKey: 'skill',
    pluralKey: 'skills',
    labels: {
        singular: 'უნარი',
        genitiveSingular: 'უნარის',
        genitivePlural: 'უნარების'
    }
});
// ==========================================
// MongoDB ბაზასთან დაკავშირება (Mongoose)
// ==========================================
async function connectDB() {
    const mongoUri = process.env.MONGO_URI?.trim();

    if (!mongoUri) {
        console.warn('⚠️ MONGO_URI არ არის მითითებული .env ფაილში. ბაზასთან კავშირი გამოტოვებულია.');
        return;
    }

    try {
        await mongoose.connect(mongoUri, { dbName: 'portfolio' });
        console.log('✅ MongoDB ბაზასთან (portfolio) კავშირი წარმატებით დამყარდა');
    } catch (error) {
        console.error('❌ MongoDB ბაზასთან დაკავშირების შეცდომა:', error.message);
        process.exit(1);
    }
}

// ==========================================
// სერვერის გაშვება
// ==========================================
connectDB().then(() => {
    app.listen(port, () => {
        console.log(`Example app listening on port ${port}`);
    });
});
