import React, { useState } from 'react';
import { Phone, MessageCircle, MessageSquare, ExternalLink, ChevronDown, Check } from 'lucide-react';

interface PhoneActionsProps {
  phoneNumber: string;
  customerName?: string;
  ticketOrContext?: string; // e.g. "TV Repair #TR-102" or "Debt Balance: 50,000 IQD"
  variant?: 'compact' | 'expanded' | 'badge' | 'buttons';
  className?: string;
}

export const PhoneActions: React.FC<PhoneActionsProps> = ({
  phoneNumber,
  customerName = 'Customer',
  ticketOrContext = 'FlowRepair TV Service',
  variant = 'compact',
  className = ''
}) => {
  const [showQuickTemplates, setShowQuickTemplates] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!phoneNumber || phoneNumber.trim() === '') {
    return <span className="text-slate-400 text-xs italic">No phone provided</span>;
  }

  // Clean phone number for tel/sms/wa
  const cleanDigits = phoneNumber.replace(/[^0-9+]/g, '');

  // Format WhatsApp number
  let waNumber = cleanDigits;
  if (waNumber.startsWith('0')) {
    // Default to Iraq country code 964 if starts with 0
    waNumber = '964' + waNumber.substring(1);
  } else if (waNumber.startsWith('+')) {
    waNumber = waNumber.substring(1);
  }

  // Pre-filled quick messages for Android WhatsApp/SMS
  const quickMessages = [
    `Hello ${customerName}, regarding your ${ticketOrContext}: Your repair is complete and ready for pickup at our workshop!`,
    `Hello ${customerName}, regarding your ${ticketOrContext}: We have diagnosed your device. Please contact us to confirm repair price.`,
    `Hello ${customerName}, this is a quick update regarding ${ticketOrContext}. Please get in touch with our shop when available.`,
    `Hello ${customerName}, friendly reminder regarding your balance for ${ticketOrContext}. Thank you!`
  ];

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.location.href = `tel:${cleanDigits}`;
  };

  const handleWhatsApp = (message: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const encoded = encodeURIComponent(message);
    const url = `https://wa.me/${waNumber}?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSMS = (message: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const encoded = encodeURIComponent(message);
    window.location.href = `sms:${cleanDigits}?body=${encoded}`;
  };

  const copyToClipboard = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(phoneNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-800 font-medium ${className}`}>
        <Phone className="w-3.5 h-3.5 text-indigo-600" />
        <span>{phoneNumber}</span>
        <div className="flex items-center gap-1 ml-1 border-l border-slate-300 pl-1.5">
          <button
            onClick={handleCall}
            title="Android Call Redirect"
            className="p-1 hover:bg-emerald-100 text-emerald-700 rounded transition-colors"
          >
            <Phone className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => handleWhatsApp(quickMessages[0], e)}
            title="WhatsApp Redirect"
            className="p-1 hover:bg-emerald-100 text-emerald-600 rounded transition-colors"
          >
            <MessageCircle className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => handleSMS(quickMessages[0], e)}
            title="SMS Message Redirect"
            className="p-1 hover:bg-sky-100 text-sky-600 rounded transition-colors"
          >
            <MessageSquare className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  if (variant === 'buttons') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <a
          href={`tel:${cleanDigits}`}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>Call Phone</span>
        </a>

        <button
          type="button"
          onClick={(e) => handleWhatsApp(quickMessages[0], e)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>WhatsApp</span>
        </button>

        <a
          href={`sms:${cleanDigits}?body=${encodeURIComponent(quickMessages[0])}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center justify-center p-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
          title="SMS Direct Redirect"
        >
          <MessageSquare className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center gap-1.5 ${className}`}>
      <span 
        onClick={copyToClipboard}
        className="font-mono text-xs text-slate-800 hover:text-indigo-600 cursor-pointer font-medium hover:underline flex items-center gap-1"
        title="Click to copy phone number"
      >
        {phoneNumber}
        {copied && <Check className="w-3 h-3 text-emerald-600" />}
      </span>

      <div className="flex items-center gap-0.5 bg-slate-100 border border-slate-200 rounded-md p-0.5">
        {/* Direct Call Button */}
        <a
          href={`tel:${cleanDigits}`}
          onClick={(e) => e.stopPropagation()}
          className="p-1 hover:bg-emerald-500 hover:text-white text-emerald-700 rounded transition-colors"
          title={`Call ${phoneNumber} (Android Phone Redirect)`}
        >
          <Phone className="w-3.5 h-3.5" />
        </a>

        {/* WhatsApp Direct Redirect */}
        <button
          type="button"
          onClick={(e) => handleWhatsApp(quickMessages[0], e)}
          className="p-1 hover:bg-emerald-600 hover:text-white text-emerald-600 rounded transition-colors"
          title={`Send WhatsApp message to ${phoneNumber}`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
        </button>

        {/* Quick Template Menu Toggle */}
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowQuickTemplates(!showQuickTemplates);
            }}
            className="p-1 hover:bg-slate-200 text-slate-600 rounded transition-colors"
            title="Quick Message Templates"
          >
            <ChevronDown className="w-3 h-3" />
          </button>

          {showQuickTemplates && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-full mt-1.5 w-64 bg-slate-900 text-white rounded-xl shadow-2xl p-2.5 z-50 border border-slate-700 text-xs space-y-2 animate-in fade-in slide-in-from-top-1"
            >
              <div className="font-bold text-[11px] text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-800 flex justify-between items-center">
                <span>Quick WhatsApp & SMS</span>
                <button 
                  onClick={() => setShowQuickTemplates(false)}
                  className="text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              </div>

              {quickMessages.map((msg, idx) => (
                <div key={idx} className="bg-slate-800/80 hover:bg-slate-800 p-2 rounded-lg space-y-1.5 border border-slate-700">
                  <p className="text-[11px] text-slate-200 leading-snug">{msg}</p>
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-700/60">
                    <button
                      onClick={(e) => {
                        handleWhatsApp(msg, e);
                        setShowQuickTemplates(false);
                      }}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3" />
                      WhatsApp
                    </button>
                    <button
                      onClick={(e) => {
                        handleSMS(msg, e);
                        setShowQuickTemplates(false);
                      }}
                      className="px-2 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded text-[10px] font-bold flex items-center gap-1"
                    >
                      <MessageSquare className="w-3 h-3" />
                      SMS
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
