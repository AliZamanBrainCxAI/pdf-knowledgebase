'use client';
import { useState } from 'react';
import AskQuestions from './components/AskQuestions';
import PdfDropzone from './components/FileUpload';

export default function Home() {
  const [selectedFile, setSelectedFile] = useState(null);

  return (
    <div className="w-full">
      <PdfDropzone
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
      />
      {selectedFile && <AskQuestions selectedFile={selectedFile} />}
    </div>
  );
}
