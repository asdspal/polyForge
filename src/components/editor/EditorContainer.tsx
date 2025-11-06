import { useState } from 'react';
import { useAppStore } from '@/store/index';
import EditorToolbar from './EditorToolbar';
import CodeEditor from './CodeEditor';

const EditorContainer = () => {
  const { compilationResult } = useAppStore();
  const [isFormatting, setIsFormatting] = useState(false);

  const handleFormat = () => {
    setIsFormatting(true);
    // The actual formatting is handled in the CodeEditor component
    // This is just to update the UI state
    setTimeout(() => setIsFormatting(false), 500); // Simulate formatting time
  };

  return (
    <div className="flex flex-col h-full w-full">
      <EditorToolbar />
      <div className="flex-1 overflow-hidden">
        <CodeEditor
          compilationResult={compilationResult}
          isFormatting={isFormatting}
          onFormat={handleFormat}
        />
      </div>
    </div>
  );
};

export default EditorContainer;