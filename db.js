import mongoose from "mongoose";
const mongoURI = "mongodb://root:examplepassword@mongo:27017/cloudPad?authSource=admin"

const connectToMongo = async ()=>{
    await mongoose.connect(mongoURI)
    console.log("Connected To Mongoose")
}

export default connectToMongo
