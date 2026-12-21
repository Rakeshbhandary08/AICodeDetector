

export function normalization(code){
   return code.replace(/\r\n/g,'\n').split('\n')
}