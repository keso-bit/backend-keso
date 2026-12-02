const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'პროექტის სახელი (name) სავალდებულოა'],
            trim: true
        },
        description: {
            type: String,
            required: [true, 'პროექტის აღწერა (description) სავალდებულოა'],
            trim: true
        }
    },
    {
        timestamps: true,
        collection: 'tasks'
    }
);

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
