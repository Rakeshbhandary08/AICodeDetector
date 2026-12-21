import {z} from 'zod';

export const MAX_CHARS=1000;
export const LANGUAGES=['javascript','python','cpp','java']

//object =  { code: 'print(1)', language: 'python' } 

export const analyzeSchema=z.object({
   code: z
    .string().min(1,'Code is required')
    .max(MAX_CHARS,'To long...')
    .refine(s=>s.trim().length > 0,'...'),
  language: z
    .enum(LANGUAGES)
})



