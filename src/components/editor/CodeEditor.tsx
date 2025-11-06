import React, { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useAppStore } from '@/store/index';
import { formatSolidityCode } from '@/utils/formatCode';
import Toast from '@/utils/toast';
import type { CompilationResult } from '@/types';
import type { MonacoEditor, Monaco, DiagnosticMarker } from '@/types/monaco';
import CompilationErrors from './CompilationErrors';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface CodeEditorProps {
  compilationResult: CompilationResult | null;
  isFormatting: boolean;
  onFormat: () => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({
  compilationResult,
  isFormatting,
  onFormat
}) => {
  const { code, setCode } = useAppStore();
  const editorRef = useRef<MonacoEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);

  const handleEditorDidMount = (editor: MonacoEditor, monacoInstance: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monacoInstance;

    // Register Solidity language when editor mounts
    void import('@/utils/monaco/solidity').then(({ registerSolidityLanguage }) => {
      registerSolidityLanguage(monacoInstance);
    });
    
    // Add Ctrl+S save functionality
    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS, () => {
      // Save logic would go here - for now we just ensure the store is updated
      console.log('Code saved to store');
    });
    
    // Add Shift+Alt+F format functionality
    editor.addCommand(monacoInstance.KeyMod.Shift | monacoInstance.KeyMod.Alt | monacoInstance.KeyCode.KeyF, () => {
      if (!code) return;
      
      // Execute the async formatting function without awaiting
      void (async () => {
        try {
          const formattedCode = await formatSolidityCode(code);
          setCode(formattedCode);
          Toast.show('Code formatted successfully!', { type: 'success' });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to format code';
          Toast.show(errorMessage, { type: 'error' });
        }
      })();
    });
  };

  const handleChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
    }
  };

  // Update editor markers when compilation result changes
  useEffect(() => {
    if (editorRef.current && monacoRef.current && compilationResult) {
      const monaco = monacoRef.current;
      const editor = editorRef.current;
      
      // Convert errors and warnings to diagnostic format
      const diagnostics: DiagnosticMarker[] = [];
      
      // Add errors
      if (compilationResult.errors) {
        compilationResult.errors.forEach(error => {
          diagnostics.push({
            severity: monaco.MarkerSeverity.Error,
            message: error.message,
            startLineNumber: error.lineNumber || 1,
            startColumn: 1,
            endLineNumber: error.lineNumber || 1,
            endColumn: 1000, // End of line
            code: error.type || 'error'
          });
        });
      }
      
      // Add warnings
      if (compilationResult.warnings) {
        compilationResult.warnings.forEach(warning => {
          diagnostics.push({
            severity: monaco.MarkerSeverity.Warning,
            message: warning.message,
            startLineNumber: warning.lineNumber || 1,
            startColumn: 1,
            endLineNumber: warning.lineNumber || 1,
            endColumn: 1000, // End of line
            code: warning.type || 'warning'
          });
        });
      }
      
      // Set markers for the current model
      const model = editor.getModel();
      if (model) {
        monaco.editor.setModelMarkers(model, 'compiler', diagnostics);
      }
    }
  }, [compilationResult]);

  // Function to navigate to a specific line
  const navigateToLine = (lineNumber: number) => {
    if (editorRef.current) {
      editorRef.current.revealLineInCenter(lineNumber);
      editorRef.current.setPosition({ lineNumber, column: 1 });
      editorRef.current.focus();
    }
 };

  return (
    <Card className="flex flex-col h-full">
      <div className="flex justify-between items-center p-3 border-b">
        <h3 className="text-lg font-semibold">Smart Contract Editor</h3>
        <Button
          onClick={onFormat}
          disabled={isFormatting}
          variant="secondary"
        >
          {isFormatting ? 'Formatting...' : 'Format Code'}
        </Button>
      </div>
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language="solidity"
          value={code}
          onChange={handleChange}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            theme: 'vs-dark',
            tabSize: 2,
            insertSpaces: true,
            autoClosingBrackets: 'always',
            autoIndent: 'full',
            formatOnType: true,
            formatOnPaste: true,
            suggest: {
              showKeywords: true,
              showSnippets: true,
            },
            glyphMargin: true, // This enables the gutter where error markers appear
          }}
        />
      </div>
      <CompilationErrors
        compilationResult={compilationResult}
        onNavigateToLine={navigateToLine}
      />
    </Card>
  );
};

export default CodeEditor;