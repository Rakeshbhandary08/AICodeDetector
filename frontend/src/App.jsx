import React, { useState } from 'react'
import CodeInput from './components/CodeInput'
import { MAX_CHARS } from './constants/constants'
import axios from 'axios'

const App = () => {

  const [code,setCode]=useState('')
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState('')
  const [result,setResult]=useState()

  const canAnalyze=code.trim() !== '' && code.length <= MAX_CHARS

  //Analyze logic
  async function handleAnalyze(){
    if(!canAnalyze || loading){
      return
    }
    
    setLoading(true)
    setError('')
    setResult(null)

    try{
        const {data}=await axios.post(import.meta.env.VITE_BACKEND_URL + "/analyze" ,{code},{timeout:15000})
        console.log("DATA",data)
        setResult(data)
    }
    catch(err){
        console.log(err)
        setError(err?.response?.data?.error || err.message)
    }finally{
      setLoading(false)
    }
  }

  return (
  <div className='min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-100 py-10 px-10'>
    <h1 className='text-3xl font-bold text-blue-500 mb-3 text-center'>AI Code Detector</h1>
    <CodeInput value={code} onChange={setCode}/>

    <button className='mt-4 px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
      onClick={handleAnalyze} disabled={!canAnalyze}>
      {loading ? 'Analyzing...' : 'Analyze'}
    </button>

    {error && (
        <p className='mt-4 text-red-600 text-sm'>{error}</p>
     )}

      {/* Show the Final Result */}
      {result && 
        (
          <div className=' mt-4 p-4 border rounded space-y-2'>
            <p className='font-bold text-lg'>Score : {result.score} ({result.verdict})</p>
            <p className='text-xs text-gray-500'> {result.lines} lines • Hybrid</p>
            <ul className='list-disc pl-5 text-sm'>
              {result.reasons.map((reason,i)=>(
                <li key={i}>{reason}</li>
              ))}
            </ul>
          </div>
        )
      }
  </div>
  )
}

export default App