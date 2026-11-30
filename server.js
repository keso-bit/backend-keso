const express = require('express');
const app = express();
const port = 3000;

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
let users = [
    { id: 1, name: "Giorgi", age: 28, position: "Developer" },
    { id: 2, name: "Luka", age: 25, position: "Developer" },
    { id: 3, name: "Lizi", age: 22, position: "Designer" }
];

// პროექტების მასივი (CRUD ოპერაციებისთვის)
let projects = [
    { id: 1, name: "My First Website" },
    { id: 2, name: "Portfolio Website" },
    { id: 3, name: "Todo List" }
];

// მომხმარებლის (Keso) საწყისი მონაცემები
let user = {
    name: "keso",
    age: 14,
    position: "developer"
};

// უნარების მასივი
const skills = [
    "HTML",
    "CSS",
    "JavaScript",
    "React"
];

// ==========================================
// 1. USERS CRUD ოპერაციები (მასწავლებლის დავალება)
// ==========================================

// GET: ყველა მომხმარებლის მიღება
app.get('/users', (req, res) => {
    res.json(users);
});

// GET: კონკრეტული მომხმარებლის მიღება ID-ით
app.get('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const foundUser = users.find(u => u.id === id);

    if (!foundUser) {
        return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
    }

    res.json(foundUser);
});

// POST: ახალი მომხმარებლის დამატება
app.post('/users', (req, res) => {
    const { name, age, position } = req.body;

    if (!name || age === undefined || !position) {
        return res.status(400).json({ message: "ყველა ველი (name, age, position) სავალდებულოა" });
    }

    // ახალი ID-ის გენერირება (ყველაზე დიდ ID-ს + 1)
    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newUser = {
        id: newId,
        name,
        age: Number(age),
        position
    };

    users.push(newUser);
    res.status(201).json({
        message: "მომხმარებელი წარმატებით დაემატა",
        user: newUser
    });
});

// PUT: მომხმარებლის სრული განახლება ID-ით
app.put('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
        return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
    }

    const { name, age, position } = req.body;

    if (!name || age === undefined || !position) {
        return res.status(400).json({ message: "ყველა ველი (name, age, position) სავალდებულოა" });
    }

    users[userIndex] = {
        id,
        name,
        age: Number(age),
        position
    };

    res.json({
        message: "მომხმარებელი წარმატებით განახლდა (PUT)",
        user: users[userIndex]
    });
});

// PATCH: მომხმარებლის ნაწილობრივი განახლება ID-ით
app.patch('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const foundUser = users.find(u => u.id === id);

    if (!foundUser) {
        return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
    }

    const { name, age, position } = req.body;

    if (name !== undefined) foundUser.name = name;
    if (age !== undefined) foundUser.age = Number(age);
    if (position !== undefined) foundUser.position = position;

    res.json({
        message: "მომხმარებელი წარმატებით განახლდა (PATCH)",
        user: foundUser
    });
});

// DELETE: მომხმარებლის წაშლა ID-ით
app.delete('/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
        return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
    }

    const deletedUser = users.splice(userIndex, 1)[0];

    res.json({
        message: "მომხმარებელი წარმატებით წაიშალა",
        user: deletedUser
    });
});

// ==========================================
// 2. PROJECTS CRUD ოპერაციები
// ==========================================

// GET: ყველა პროექტის მიღება
app.get('/projects', (req, res) => {
    res.json(projects);
});

// GET: კონკრეტული პროექტის მიღება ID-ით
app.get('/projects/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const project = projects.find(p => p.id === id);

    if (!project) {
        return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
    }

    res.json(project);
});

// POST: ახალი პროექტის დამატება
app.post('/projects', (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({ message: "პროექტის სახელი (name) სავალდებულოა" });
    }

    const newId = projects.length > 0 ? Math.max(...projects.map(p => p.id)) + 1 : 1;
    const newProject = {
        id: newId,
        name
    };

    projects.push(newProject);
    res.status(201).json({
        message: "პროექტი წარმატებით დაემატა",
        project: newProject
    });
});

// PUT: პროექტის სრული განახლება ID-ით
app.put('/projects/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const projectIndex = projects.findIndex(p => p.id === id);

    if (projectIndex === -1) {
        return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
    }

    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: "პროექტის სახელი (name) სავალდებულოა" });
    }

    projects[projectIndex] = {
        id,
        name
    };

    res.json({
        message: "პროექტი წარმატებით განახლდა (PUT)",
        project: projects[projectIndex]
    });
});

// PATCH: პროექტის ნაწილობრივი განახლება ID-ით
app.patch('/projects/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const project = projects.find(p => p.id === id);

    if (!project) {
        return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
    }

    const { name } = req.body;
    if (name !== undefined) {
        project.name = name;
    }

    res.json({
        message: "პროექტი წარმატებით განახლდა (PATCH)",
        project
    });
});

// DELETE: პროექტის წაშლა ID-ით
app.delete('/projects/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const projectIndex = projects.findIndex(p => p.id === id);

    if (projectIndex === -1) {
        return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
    }

    const deletedProject = projects.splice(projectIndex, 1)[0];

    res.json({
        message: "პროექტი წარმატებით წაიშალა",
        project: deletedProject
    });
});

// ==========================================
// 3. USER (პირადი პროფილი) და SKILLS მეთოდები
// ==========================================

// პირველი GET - მომხმარებლის (Keso) ინფორმაცია
app.get('/user', (req, res) => {
    res.json(user);
});

// მომხმარებლის (Keso) განახლება (PUT & PATCH)
app.put('/user', (req, res) => {
    const { name, age, position } = req.body;
    if (!name || age === undefined || !position) {
        return res.status(400).json({ message: "ყველა ველი (name, age, position) სავალდებულოა" });
    }
    user = { name, age, position };
    res.json({
        message: "მომხმარებლის მონაცემები სრულად განახლდა (PUT)",
        user
    });
});

app.patch('/user', (req, res) => {
    const { name, age, position } = req.body;
    if (name !== undefined) user.name = name;
    if (age !== undefined) user.age = age;
    if (position !== undefined) user.position = position;
    res.json({
        message: "მომხმარებლის მონაცემები ნაწილობრივ განახლდა (PATCH)",
        user
    });
});

// მესამე GET - უნარები
app.get('/skills', (req, res) => {
    res.json(skills);
});

// ==========================================
// სერვერის გაშვება
// ==========================================
app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
