import React from 'react'
import { MAX_CHARS } from '../constants/constants';

const CodeInput = ({value,onChange}) => {
  
  let chars=value.length;
  const lines=value === " " ? 0 : value.split("\n").length
  const overLimit=chars > MAX_CHARS

  return (
    <div>
        <textarea className='no-scrollbar w-full h-80 font-mono text-sm border rounded p-3 resize-y overflow-auto whitespace-pre'
        value={value} onChange={(e)=>onChange(e.target.value)} placeholder='Paste your code here' spellCheck={false}/>

        <p className={`text-sm mt-1 ${overLimit ? 'text-red-500' : 'text-gray-500'}`} >
            {lines} {lines === 1 ? "line" : "lines"} · {chars} / {MAX_CHARS} characters
        </p>

        {overLimit && (
        <p className="text-sm text-red-500">
          Code is too long. Please trim it to {MAX_CHARS} characters or fewer.
        </p>
      )}
    </div>
  )

}

export default CodeInput