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

// მომხმარებლის საწყისი მონაცემები
let user = {
    name: "keso",
    age: 14,
    position: "developer"
};

// პროექტების საწყისი მასივი (CRUD ოპერაციებისთვის)
let projects = [
    {
        id: 1,
        name: "My First Website"
    },
    {
        id: 2,
        name: "Portfolio Website"
    },
    {
        id: 3,
        name: "Todo List"
    }
];

// უნარების მასივი
const skills = [
    "HTML",
    "CSS",
    "JavaScript",
    "React"
];

// ==========================================
// 1. GET მეთოდები (მონაცემების მიღება)
// ==========================================

// პირველი GET - მომხმარებლის ინფორმაცია
app.get('/user', (req, res) => {
    res.json(user);
});

// მეორე GET - პროექტების მასივი
app.get('/projects', (req, res) => {
    res.json(projects);
});

// კონკრეტული პროექტის მიღება ID-ით
app.get('/projects/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const project = projects.find(p => p.id === id);

    if (!project) {
        return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
    }

    res.json(project);
});

// მესამე GET - უნარები
app.get('/skills', (req, res) => {
    res.json(skills);
});

// ==========================================
// 2. POST მეთოდი (ახალი მონაცემის დამატება)
// ==========================================

// ახალი პროექტის დამატება
app.post('/projects', (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({ message: "პროექტის სახელი (name) სავალდებულოა" });
    }

    // ახალი ID-ის გენერირება (ყველაზე დიდ ID-ს + 1)
    const newId = projects.length > 0 ? Math.max(...projects.map(p => p.id)) + 1 : 1;
    const newProject = {
        id: newId,
        name: name
    };

    projects.push(newProject);
    res.status(201).json({
        message: "პროექტი წარმატებით დაემატა",
        project: newProject
    });
});

// ==========================================
// 3. PUT და PATCH მეთოდები (მონაცემების განახლება)
// ==========================================

// PUT - პროექტის სრული განახლება ID-ის მიხედვით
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

    // პროექტის მონაცემების სრული განახლება
    projects[projectIndex] = {
        id: id,
        name: name
    };

    res.json({
        message: "პროექტი წარმატებით განახლდა (PUT)",
        project: projects[projectIndex]
    });
});

// PATCH - პროექტის ნაწილობრივი განახლება ID-ის მიხედვით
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
        project: project
    });
});

// მომხმარებლის მონაცემების სრული განახლება (PUT)
app.put('/user', (req, res) => {
    const { name, age, position } = req.body;
    if (!name || age === undefined || !position) {
        return res.status(400).json({ message: "ყველა ველი (name, age, position) სავალდებულოა" });
    }
    user = { name, age, position };
    res.json({
        message: "მომხმარებლის მონაცემები სრულად განახლდა (PUT)",
        user: user
    });
});

// მომხმარებლის მონაცემების ნაწილობრივი განახლება (PATCH)
app.patch('/user', (req, res) => {
    const { name, age, position } = req.body;
    if (name !== undefined) user.name = name;
    if (age !== undefined) user.age = age;
    if (position !== undefined) user.position = position;
    res.json({
        message: "მომხმარებლის მონაცემები ნაწილობრივ განახლდა (PATCH)",
        user: user
    });
});

// ==========================================
// 4. DELETE მეთოდი (მონაცემების წაშლა)
// ==========================================

// პროექტის წაშლა ID-ის მიხედვით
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

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
