import React, { useState } from 'react'
import CodeInput from './components/CodeInput'
import { MAX_CHARS } from './constants/constants'

const App = () => {
  const [code,setCode]=useState(' ')

  const canAnalyze=code.trim() !== ' ' && code.length <= MAX_CHARS

  //Analyze logic
  function handleAnalyze(){
    console.log("CODE",code)
  }

  return (
  <div className='max-w-3xl mx-auto p-6 '>
    <h1 className='text-3xl font-bold text-blue-500 '>AI Code Detector</h1>
    <CodeInput value={code} onChange={setCode}/>

    <button className='mt-4 px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
      onClick={handleAnalyze} disabled={!canAnalyze}>
      Analyze
    </button>
  </div>
  )
}

export default App