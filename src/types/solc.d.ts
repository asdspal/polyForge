declare module 'solc' {
  export interface SolcCompiler {
    compile: (input: string) => string;
    // Add other methods as needed
 }
  
  const solc: SolcCompiler;
  export default solc;
}