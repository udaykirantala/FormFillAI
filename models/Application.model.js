import mongoose from "mongoose"

// const ApplicationSchema = mongoose.Schema({
//     name: {
//         type: String,
//         required: true
//     },
//     email: {
//         type: String,
//         required: true
//     },
//     phone: {
//         type: String,
//         required: true
//     },
//     course: {
//         type: String,
//         required: true
//     },
//     skills: {
//         type: String,
//         required: true
//     },
//     experience: {
//         type: String,
//         required: false
//     },
//     createdAt: {
//         type: Date,
//         default: Date.now,
//         required: true
//     },
//     updatedAt: {
//         type: Date,
//         default: Date.now,
//         required: true
//     }
// })
const ApplicationSchema = mongoose.Schema({
    formType: {
        type: String,
        required: true,
        enum: ["job", "college"] // add new form type keys here as you add forms
    },
    data: {
        type: Object,
        required: true,
        default: {}
    },
    sourceFile: {
        type: String,
        required: false
    }
}, { timestamps: true }) // auto-manages createdAt and updatedAt correctly
 
const Application = mongoose.model("Application", ApplicationSchema)
 
export default Application