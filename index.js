/*// Import the 'path' module. This is essential for working with file and directory paths.
const path = require('path');
const express = require('express');
const app = express();
const fs = require('fs');

// Middleware to parse incoming JSON payloads
app.use(express.json());
// Middleware to parse incoming URL-encoded payloads (like from forms)
app.use(express.urlencoded({extended: true}));

// Middleware to serve static files (like CSS, images) from the 'public' directory
// The original code was missing the 'path' import, which would cause an error here.
app.use(express.static(path.join(__dirname, "public")));

// Set the view engine to EJS, so Express knows how to handle .ejs files
app.set('view engine', 'ejs');

// Route handler for the homepage
app.get("/", function(req, res) {
    fs.readdir(`./files`,function(err,files){
       res.render("index",{files:files});//render index.ejs and pass files array
        
    })
    // Instead of res.send(), we use res.render() to show an EJS view.
    // This will look for a file named 'index.ejs' in a 'views' folder.
    res.render("index");
});

// Start the server on port 3000
// It's a good practice to add a callback function to know when the server has started.
app.listen(3000, function() {
    console.log("Server is running on port 3000. Visit http://localhost:3000");
});*/

const path = require('path');
const fs = require('fs'); // Make sure to require the 'fs' module
const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set('view engine', 'ejs');

// CORRECTED HOME ROUTE
app.get("/", function (req, res) {
    // We must read the 'files' directory first
    fs.readdir('./files', function (err, files) {
        if (err) {
            console.error("Could not list the directory.", err);
            process.exit(1);
        }

        // Then, we pass the 'files' array to the template.
        // The key 'files' here creates the variable available in EJS.
        res.render("index", { files: files });
    });
});

// Route to handle the creation of a new task
/*app.post("/create", function(req, res) {
   const title = req.body.title.split(' ').join('') + '.txt';
   const content = req.body.details;

   fs.writeFile(`./files/${title}`, content, function(err) {
       if (err) {
           return res.status(500).send('Error creating file: ' + err);
       }
       res.redirect("/");
   });
});*/

// Route to show the content of a specific task file
app.get("/file/:filename", function (req, res) {
    fs.readFile(`./files/${req.params.filename}`, "utf-8", function (err, filedata) {
        if (err) {
            return res.status(500).send('Error reading file: ' + err);
        }
        res.render('show', { filename: req.params.filename, filedata: filedata });
    });
});

app.get("/edit/:filename", function (req, res) {
    fs.readFile(`./files/${req.params.filename}`, "utf-8", function (err, filedata) {
        if (err) {
            return res.status(500).send('Error reading file: ' + err);
        }
        res.render('edit', { filename: req.params.filename, filedata: filedata });
    });
});

app.post("/edit", function (req, res) {
    fs.rename(`./files/${req.body.previous}`, `./files/${req.body.new}`, function (err) {
        if (err) {
            return res.status(500).send('Error updating file: ' + err);
        } else {
            res.redirect("/");
        }
    })
});

app.post("/create", function (req, res) {
    fs.writeFile(`./files/${req.body.title.split(' ').join('')}.txt`, req.body.details, function (err) {
        if (err) {
            console.error(err);
            return res.status(500).send("Error creating the file.");
        }

        // The redirect only happens *inside* the callback, after the file is done
        res.redirect("/");
    });
});

app.get("/add/:filename", function (req, res) {
    fs.readFile(`./files/${req.params.filename}`, "utf-8", function (err, filedata) {
        if (err) {
            return res.status(500).send('Error reading file: ' + err);
        }
        res.render('add', { filename: req.params.filename, filedata: filedata });
    });
});

app.post("/add", function (req, res) {
    const filename = req.body.filename;
    const newData = req.body.newDetails; // Get the new data

    // Use fs.appendFile to add content. It's made for this!
    fs.appendFile(`./files/${filename}`, newData, function (err) {
        if (err) {
            console.error(err);
            return res.status(500).send("Error adding to the file.");
        }
        res.redirect("/");
    });
});



app.listen(3000, function () {
    console.log("Server is running on port 3000");
});

