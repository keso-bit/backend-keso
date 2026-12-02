const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'უნარის სახელი (name) სავალდებულოა'],
            trim: true
        },
        level: {
            type: String,
            required: [true, 'უნარის დონე (level) სავალდებულოა'],
            trim: true
        }
    },
    {
        timestamps: true,
        collection: 'skills'
    }
);

const Skill = mongoose.model('Skill', skillSchema);

module.exports = Skill;
