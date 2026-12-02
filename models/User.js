const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, 'სახელი სავალდებულოა'],
            trim: true
        },
        lastName: {
            type: String,
            required: [true, 'გვარი სავალდებულოა'],
            trim: true
        },
        age: {
            type: Number,
            required: [true, 'ასაკი სავალდებულოა'],
            validate: {
                validator: (value) => Number.isFinite(value) && value > 18,
                message: 'ასაკი უნდა იყოს 18-ზე მეტი'
            }
        },
        position: {
            type: String,
            required: [true, 'პოზიცია სავალდებულოა'],
            trim: true
        },
        email: {
            type: String,
            required: false,
            trim: true,
            lowercase: true
        }
    },
    {
        timestamps: true,
        collection: 'users'
    }
);

const User = mongoose.model('User', userSchema);

module.exports = User;
