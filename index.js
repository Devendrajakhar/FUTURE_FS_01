const express = require('express');
const app = express();
const port = 3000;
const mongoose = require('mongoose');
const projectmodel = require('./models/project');
const contactmodel = require('./models/contact');
const multer = require('multer');
const path = require("path");
const fs = require("fs");

const session = require("express-session");
const flash = require("connect-flash");

app.use(session({
    secret: "supersecretkey",
    resave: false,
    saveUninitialized: true
}));

app.use(flash());

// Make flash messages available globally in EJS
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use(express.static('public'));
mongoose.connect('mongodb://127.0.0.1:27017/PortfolioDB')
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));


app.get('/', (req, res) => {
    res.render('home');
});

app.get('/about', (req, res) => {
    res.render('about');
});


app.get('/contact', (req, res) => {
    res.render('contact');
});


app.get('/project', async (req, res) => {
    try {
        const projects = await projectmodel.find();  // fetch all projects

        res.render('project', {
            projects: projects
        });
    } catch (err) {
        console.log(err);
        req.flash("error", "Failed to load projects!");
        res.redirect('/');
    }
});


app.get('/resume', (req, res) => {
    res.render('resume');
});



const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.resolve(`./public/uploads/`));
    },
    filename: function (req, file, cb) {
        const fileName = `${Date.now()}-${file.originalname}`;
        cb(null, fileName);
    },
});
const upload = multer({ storage: storage });


app.post('/add-project', upload.single("projectimage"), async (req, res) => {
    try {
        const { projectname, description, skill, githublink, projectlink } = req.body;

        await projectmodel.create({
            projectimage: `/uploads/${req.file.filename}`,
            projectname,
            description,
            skill,
            githublink,
            projectlink
        });

        req.flash("success", "Project added successfully!");
        res.redirect('/project');

    } catch (err) {
        req.flash("error", "Failed to add project!");
        res.redirect('/project');
    }
});

app.post('/contact-form', async (req, res) => {
    try {
        const { name, email, message } = req.body;

        await contactmodel.create({ name, email, message });

        req.flash("success", "Your message has been sent!");
        res.redirect('/contact');

    } catch (err) {
        req.flash("error", "Failed to send message!");
        res.redirect('/contact');
    }
});

app.get('/project/delete/:id', async (req, res) => {
    try {
        const id = req.params.id;
        await projectmodel.findByIdAndDelete(id);

        req.flash("success", "Project deleted successfully!");
        res.redirect('/project');
    } catch (err) {
        req.flash("error", "Failed to delete project!");
        res.redirect('/project');
    }
});

app.get('/project/update/:id', async (req, res) => {
    try {
        const project = await projectmodel.findById(req.params.id);

        if (!project) {
            req.flash("error", "Project not found!");
            return res.redirect('/project');
        }

        res.render('updateProject', { project });
    } catch (err) {
        req.flash("error", "Failed to load update page!");
        res.redirect('/project');
    }
});


app.post('/project/update/:id', upload.single("projectimage"), async (req, res) => {
    try {
        const id = req.params.id;
        const project = await projectmodel.findById(id);

        if (!project) {
            req.flash("error", "Project not found!");
            return res.redirect('/project');
        }

        // If new file uploaded → replace old file
        let updatedImage = project.projectimage;

        if (req.file) {
            // Delete old file
            const oldPath = path.join(__dirname, "public", project.projectimage);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);

            // Save new file path
            updatedImage = `/uploads/${req.file.filename}`;
        }

        // Update document
        await projectmodel.findByIdAndUpdate(id, {
            projectname: req.body.projectname,
            description: req.body.description,
            skill: req.body.skill,
            githublink: req.body.githublink,
            projectlink: req.body.projectlink,
            projectimage: updatedImage
        });

        req.flash("success", "Project updated successfully!");
        res.redirect('/project');

    } catch (err) {
        console.log(err);
        req.flash("error", "Failed to update project!");
        res.redirect('/project');
    }
});



app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
}); 