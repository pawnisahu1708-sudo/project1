import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
        trim:true

    },
    email:{
        type: String,
        required:true,
        lowercase:true,
        unique:true
    },
    password:{
        type: String,
        required:true
    },
            role: {
            type: String,
            enum: ["admin", "seller", "customer"],
            default: "customer"
        },

        status: {
            type: String,
            enum: ["active", "blocked"],
            default: "active"
        },
        refreshTokenHash: {
    type: String,
    default: null,
    select: false
},
resetPasswordTokenHash: {
    type: String,
    default: null,
    select: false
},

resetPasswordExpires: {
    type: Date,
    default: null,
    select: false
}
    },
    {
        timestamps: true
    }
);


 

const user= mongoose.model("User", userSchema);
export default user;