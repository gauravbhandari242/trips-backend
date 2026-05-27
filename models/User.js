const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true }, // lowercase se login errors kam hote hain
  password: { type: String, required: true, select: false }, // select: false se password queries mein automatically nahi aayega
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

// Password ko save karne se pehle hash karo
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Password match karne ke liye method
userSchema.methods.correctPassword = async function(candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

module.exports = mongoose.model('User', userSchema);