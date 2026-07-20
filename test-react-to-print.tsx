import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

export function Test() {
  const contentRef = useRef(null);
  const handlePrint = useReactToPrint({ contentRef });
  
  return <div><button onClick={() => handlePrint()}>Print</button><div ref={contentRef}>Test</div></div>;
}
