import express from 'express';
import 'dotenv/config'
import cors from 'cors';
import { analyzeSchema } from './schemas.js'; //get keeper
import { normalization } from './normalize.js'; //make it normal to play
import { detectSignals } from './signals.js';
import { calculateScore } from './scores.js';
import { analyzeWithGroq } from './groq.js';


const app=express()
const PORT=process.env.PORT || 8000

app.use(cors({origin:process.env.FRONTEND_URL || 'http://localhost:5173'}))
app.use(express.json({'limit':'100kb'}))

app.get("/",(req,res)=>{
   res.send("Welcome to our App")
})

//Analyzer logic
//dummy body = body: { code: 'print(1)', language: 'python' } 
app.post('/analyze',async (req,res)=>{

    const result=analyzeSchema.safeParse(req.body)
    console.log("RESULT:",result)
    //If the result is not good
    if(!result.success){
        return res.status(400).json({error: result.error.issues.map((i)=>i.message)})
    }

    const {code,language="none"}=result.data

    const lines=normalization(code)

    const signals=detectSignals(code)
    const llmResult=await analyzeWithGroq(code,language)
    const scoreResult=calculateScore(signals,llmResult)

    return res.json({language,lines:lines.length,...scoreResult})
})

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`)
})