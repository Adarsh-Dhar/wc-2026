import { ReactNode } from "react";

interface MarkdownProps {
  content: string;
}

export function Markdown({ content }: MarkdownProps) {
  // Simple markdown parser for bold, lists, and headers
  const renderContent = (text: string) => {
    const lines = text.split("\n");
    const elements: ReactNode[] = [];
    
    let currentList: ReactNode[] = [];
    
    const pushListIfAny = () => {
      if (currentList.length > 0) {
        elements.push(<ul key={`ul-${elements.length}`}>{currentList}</ul>);
        currentList = [];
      }
    };

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      // Empty line
      if (!trimmedLine) {
        pushListIfAny();
        // Add a small spacer instead of an empty paragraph for better typography
        elements.push(<div key={`br-${index}`} className="h-2" />);
        return;
      }
      
      // Header 3
      if (trimmedLine.startsWith("### ")) {
        pushListIfAny();
        elements.push(<h3 key={`h3-${index}`}>{renderInline(trimmedLine.substring(4))}</h3>);
        return;
      }
      
      // List item
      if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("* ")) {
        currentList.push(<li key={`li-${index}`}>{renderInline(trimmedLine.substring(2))}</li>);
        return;
      }
      
      // Regular paragraph
      pushListIfAny();
      elements.push(<p key={`p-${index}`}>{renderInline(trimmedLine)}</p>);
    });
    
    pushListIfAny();
    
    return elements;
  };

  const renderInline = (text: string) => {
    // Very naive bold parser
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return <div className="markdown-body">{renderContent(content)}</div>;
}
