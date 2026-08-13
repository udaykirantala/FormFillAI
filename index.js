import express from "express";
import dotenv from "dotenv"
import mongoose from "mongoose";
import resumeRoutes  from "./routes/Resume.routes.js"
import formRoutes  from "./routes/Form.routes.js"
import applicationRoutes from "./routes/Application.routes.js"
import cors from "cors"

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json());
app.use("/api/resume",resumeRoutes)
app.use("/api/form",formRoutes)
app.use("/api/applications", applicationRoutes)  

const port = process.env.PORT
const mongooseUrl = process.env.MONGO_URL


const connectDB = async()=>{
    try {
        await mongoose.connect(mongooseUrl)
        console.log("FORMFILL AI is Connected....!");
    } catch (error) {
        console.log(error);
    }
}


connectDB().then(()=>{
    app.listen(port,()=>{
        console.log(`FORMFILL AI Server is Running in Port ${port}`);
    })
})