import {z} from 'zod';

export const MAX_CHARS=5000;


//object =  { code: 'print(1)', language: 'python' } 

export const analyzeSchema=z.object({
   code: z
    .string().min(1,'Code is required')
    .max(MAX_CHARS,'To long...')
    .refine(s=>s.trim().length > 0,'...')
})



