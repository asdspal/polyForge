import * as monaco from 'monaco-editor';

// Define types for Monaco Editor references
export type MonacoEditor = monaco.editor.IStandaloneCodeEditor;
export type Monaco = typeof monaco;

// Define diagnostic marker type
export interface DiagnosticMarker {
  severity: monaco.MarkerSeverity;
  message: string;
  startLineNumber: number;
  startColumn: number;
  endLineNumber: number;
  endColumn: number;
  code?: string;
}