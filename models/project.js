const { Schema, model } = require('mongoose');
const projectSchema = new Schema({
    projectimage: {
        type: String,
        required: true,
        trim: true
    },
    projectname: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    skill: {
        type: String,
        required: true,
        trim: true
    },
    githublink: {
        type: String,
        required: true,
        trim: true
    },
    projectlink: {
        type: String,
        required: true,
        trim: true
    }
}, { timestamps: true });

module.exports = model('Project', projectSchema);
