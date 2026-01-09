import React, { useState, useEffect } from 'react';
import { Guitar, Users, Music, Play, ChevronRight, User, Phone, Ticket, Copy, Check, Sparkles, ChevronDown, ArrowLeft, ScanBarcode, Loader2, DollarSign, X, QrCode, AlertCircle, Search, Mic, Disc, Drum } from 'lucide-react';

const Features: React.FC = () => {
  // Reservation Stages: 'intro' | 'form' | 'confirm' | 'success' | 'finalGuide' | 'lookup' | 'checkLoading' | 'result'
  const [reserveStage, setReserveStage] = useState<'intro' | 'form' | 'confirm' | 'success' | 'finalGuide' | 'lookup' | 'checkLoading' | 'result'>('intro');
  
  // States for animation and logic
  const [isTearing, setIsTearing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  // Playlist Animation State
  const [isListExpanded, setIsListExpanded] = useState(false);

  // Form Data
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    referral: '',
    count: 1
  });

  // Lookup Form Data
  const [lookupData, setLookupData] = useState({
    name: '',
    phone: ''
  });

  // Lookup Result State
  const [lookupResult, setLookupResult] = useState<{ isApproved: boolean; count?: number; name?: string; phone?: string } | null>(null);

  const TICKET_PRICE = 10000;
  const MEMBERS = [
    '강정은', '공지윤', '고예은', '이정대', '최영훈', '김선우', '이혁준',
    '안성준', '윤태훈', '박이다', '한지성', '류보현', '이주영', '안소희',
    '강정구', '이서린', '지인 없음/기타'
  ];

  // Validation Logic
  const isNameValid = /^[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]+$/.test(formData.name);
  const isLookupNameValid = /^[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]+$/.test(lookupData.name);
  const isPhoneValid = formData.phone.length === 4;
  const isFormValid = isNameValid && isPhoneValid && formData.referral !== "";

  // Script URL
  const scriptUrl = "https://script.google.com/macros/s/AKfycbxWhpWls-jnRayrb5XTF300WWHVhI2MfLhB19Vgm6xKNlanGQt6RDRiqNvpbvCemyBj4Q/exec";

  useEffect(() => {
    // Playlist animation loop: Expand for 4s, Collapse for 2s (Total 6s cycle)
    const playlistInterval = setInterval(() => {
        setIsListExpanded(prev => !prev);
    }, 4000); 
    
    return () => { clearInterval(playlistInterval); };
  }, []);

  // Effect to handle real data fetching for ticket lookup
  useEffect(() => {
    if (reserveStage === 'checkLoading') {
        const fetchTicketStatus = async () => {
            try {
                // Construct URL with query params
                const queryParams = new URLSearchParams({
                    name: lookupData.name,
                    phone: lookupData.phone,
                    t: String(Date.now()) // Anti-cache
                });

                const response = await fetch(`${scriptUrl}?${queryParams.toString()}`);
                if (!response.ok) throw new Error("Network error");
                
                const data = await response.json();
                
                // Handle response (could be array or single object depending on server logic)
                const list = Array.isArray(data) ? data : (data.data || [data]);
                
                // Find matching user (Robustness: check again client side just in case)
                const user = list.find((item: any) => {
                    const itemName = item.name || item['성함'] || item['입금자성함'];
                    // Update: Support 'phoneSuffix' and '뒷번호' keys as well
                    const itemPhone = item.phoneSuffix || item.phone || item['연락처'] || item['전화번호'] || item['뒷번호'];
                    
                    // Normalize comparison
                    return itemName === lookupData.name && String(itemPhone).trim() === String(lookupData.phone).trim();
                });

                if (user) {
                    // Status Check: 'ㅇ'
                    const status = user.status || user.confirm || user.check || user['확인상태'] || user['상태'];
                    // Quantity Check: E column data (mapped to keys like count, amount, or qty)
                    const count = user.count || user.amount || user['수량'] || user.qty || 1;

                    // Condition: Status must be exactly 'ㅇ'
                    const isApproved = status === 'ㅇ';
                    
                    if (isApproved) {
                        setLookupResult({
                            isApproved: true,
                            count: parseInt(String(count), 10) || 1,
                            name: lookupData.name,
                            phone: lookupData.phone
                        });
                    } else {
                        // Pending approval
                        setLookupResult(null);
                    }
                } else {
                    // User not found
                    setLookupResult(null);
                }
            } catch (error) {
                console.error("Lookup failed", error);
                setLookupResult(null);
            } finally {
                setReserveStage('result');
            }
        };

        fetchTicketStatus();
    }
  }, [reserveStage, lookupData.name, lookupData.phone]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleStartTicket = () => {
    if (isTearing) return;
    setIsTearing(true);
    // Wait for the tearing animation to complete before switching views
    setTimeout(() => {
        setReserveStage('form');
        setIsTearing(false);
    }, 600);
  };

  const handleCheckBeforeConfirm = () => {
    setReserveStage('confirm');
  };

  const handleFinalSubmit = () => {
    setIsSubmitting(true);
    
    // Payload separated by name and phoneSuffix (Updated Key)
    const payload = {
      name: formData.name, 
      phoneSuffix: formData.phone, // KEY CHANGED: phone -> phoneSuffix
      category: formData.referral, 
      count: formData.count, 
      amount: formData.count * TICKET_PRICE, 
      isModified: isEditing ? "수정" : "" 
    };

    fetch(scriptUrl, { 
      method: 'POST', 
      body: JSON.stringify(payload) 
    })
    .then(response => response.json())
    .then(data => {
      // Check for duplicate result from server
      if (data.result === 'duplicate') {
        alert("이미 입력된 정보입니다. 수정이 필요하다면 010-4237-9528 로 전화주세요.");
      } else {
        // Proceed to success (Account Check) only if successful
        setReserveStage('success');
      }
    })
    .catch(() => { alert("전송 오류가 발생했습니다."); })
    .finally(() => setIsSubmitting(false));
  };

  const handleLookup = () => {
    if (!lookupData.name || lookupData.phone.length !== 4) {
      alert("정확한 성함과 뒷번호 4자리를 입력해주세요.");
      return;
    }
    // Go to loading screen first
    setReserveStage('checkLoading');
  };

  return (
    <div className="w-full py-24 px-6 md:px-12 lg:px-24 relative z-10 pointer-events-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Card 1: Ticket Reservation / Lookup */}
        <div id="reserve-card" className="order-1 md:order-2 group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-[40px] p-10 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[580px] flex flex-col shadow-xl">
          
          {/* Header Section */}
          <div className="relative z-10 mb-4 flex justify-between items-start min-h-[48px]">
            <div className="flex-1 pr-4">
                <h3 className="text-2xl font-bold text-[#1A1A1A] mb-1">
                    {reserveStage === 'intro' ? '티켓 예매' : 
                     reserveStage === 'form' ? '정보 입력' :
                     reserveStage === 'confirm' ? '최종 정보 확인' :
                     reserveStage === 'success' ? '접수 완료' :
                     reserveStage === 'finalGuide' ? '안내사항' :
                     reserveStage === 'lookup' ? '예매 조회' : 
                     reserveStage === 'checkLoading' ? '조회 중' : '티켓 현황'}
                </h3>
                <p className={`text-sm font-medium transition-colors duration-300 ${reserveStage === 'success' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {reserveStage === 'intro' ? '2026.02.14 SAT | 적옥춘 VOL.2' :
                     reserveStage === 'form' ? '정확한 한글 성함과 번호 4자리를 입력해주세요.' :
                     reserveStage === 'confirm' ? '관리자 승인 후에는 정보 수정이 불가합니다.' :
                     reserveStage === 'success' ? '입금 확인 시 문자로 안내드립니다.' :
                     reserveStage === 'finalGuide' ? '반드시 아래 내용을 확인해주세요.' :
                     reserveStage === 'lookup' ? '신청하신 성함과 연락처를 입력해주세요.' :
                     reserveStage === 'checkLoading' ? '입금 내역을 대조하고 있습니다.' :
                     '성함과 연락처 뒷번호 4자리를 입력하세요.'}
                </p>
            </div>
            
            {(reserveStage === 'form' || reserveStage === 'lookup' || reserveStage === 'result') && (
                <button 
                  onClick={() => setReserveStage('intro')}
                  className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
                >
                  <ArrowLeft className="w-5 h-5 text-[#1A1A1A]" />
                </button>
            )}
          </div>

          {/* Intro Screen */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'intro' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             
             {/* Ticket Visual */}
             <div className="flex-1 flex items-center justify-center w-full">
                {/* Ticket Container */}
                <div 
                    onClick={handleStartTicket}
                    className="relative flex w-full max-w-[360px] aspect-[2.4/1] cursor-pointer transition-transform duration-300 hover:scale-105 select-none drop-shadow-[0_20px_25px_rgba(0,0,0,0.06)]"
                >
                    {/* Left Side (Main) */}
                    <div className={`flex-[3] bg-white rounded-l-3xl relative flex flex-col items-center justify-center transition-all duration-500 ${isTearing ? 'brightness-[0.98]' : ''}`}>
                         <div className="flex flex-col items-center justify-center pt-2 gap-4">
                             {/* FONT FIX: Use Noto Serif JP explicitly to match iOS look on Android */}
                             <h2 className="text-[40px] text-[#9A9A9A] font-medium tracking-widest leading-none" style={{ fontFamily: '"Noto Serif JP", serif' }}>赤玉春</h2>
                             <span className="text-[10px] text-[#9A9A9A] tracking-[0.45em] font-sans font-medium pl-1.5 opacity-90">26 . 02 . 14 . SAT</span>
                         </div>
                         <div className="absolute right-0 top-6 bottom-6 border-r-[1.5px] border-dashed border-[#E5E5E5]"></div>
                    </div>

                    {/* Right Side (Stub) */}
                    <div className={`flex-1 bg-white rounded-r-3xl flex items-center justify-center transition-all duration-500 ease-in origin-top-left ${isTearing ? 'translate-y-[120%] rotate-[20deg] opacity-0' : ''}`}>
                        <ScanBarcode className="w-10 h-10 text-[#9A9A9A] opacity-80" strokeWidth={1.2} />
                    </div>
                </div>
             </div>

             {/* Action Buttons */}
             <div className="mt-8 w-full space-y-3">
                <button 
                    onClick={() => setReserveStage('lookup')}
                    className="w-full py-4 bg-white text-[#1A1A1A] border border-[#1A1A1A]/10 text-sm font-bold rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
                >
                    티켓 발급받기
                </button>
                <button 
                    onClick={handleStartTicket}
                    className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.98]"
                >
                    예매 시작하기 <ChevronRight className="w-4 h-4" />
                </button>
             </div>

          </div>

          {/* Form Screen */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'form' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="flex flex-col gap-5 flex-1 overflow-y-auto custom-scrollbar pr-1 pb-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-[#1A1A1A]/60 flex items-center gap-2"><User className="w-4 h-4" /> 입금자 성함</label>
                    <input type="text" placeholder="한글 성함 입력" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} className={`w-full bg-white/80 border ${formData.name && !isNameValid ? 'border-red-400' : 'border-black/10'} rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all`} />
                    {formData.name && !isNameValid && (
                        <p className="text-xs text-red-500 font-medium pl-1 mt-1">숫자 및 특수기호는 불가합니다</p>
                    )}
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-[#1A1A1A]/60 flex items-center gap-2"><Phone className="w-4 h-4" /> 연락처 뒷번호 (4자리)</label>
                    <input type="tel" maxLength={4} placeholder="1234" value={formData.phone} onChange={(e) => handleInputChange('phone', e.target.value.replace(/[^0-9]/g, ''))} className="w-full bg-white/80 border border-black/10 rounded-2xl px-5 py-4 text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-black/5" />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-[#1A1A1A]/60 flex items-center gap-2"><Users className="w-4 h-4" /> 누구의 지인인가요?</label>
                    <div className="relative">
                        <select value={formData.referral} onChange={(e) => handleInputChange('referral', e.target.value)} className="w-full bg-white/80 border border-black/10 rounded-2xl px-5 py-4 text-sm appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-black/5">
                            <option value="" disabled>멤버를 선택하세요</option>
                            {MEMBERS.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                        <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-[#1A1A1A]/60 flex items-center gap-2"><Ticket className="w-4 h-4" /> 예매 매수</label>
                    <div className="flex items-center justify-between bg-white/80 border border-black/10 rounded-2xl p-2.5">
                        <button onClick={() => handleInputChange('count', Math.max(1, formData.count - 1))} className="w-12 h-12 rounded-xl hover:bg-black/5 transition-colors text-xl font-bold">-</button>
                        <span className="font-black text-[#1A1A1A] text-xl">{formData.count}매</span>
                        <button onClick={() => handleInputChange('count', Math.min(10, formData.count + 1))} className="w-12 h-12 rounded-xl hover:bg-black/5 transition-colors text-xl font-bold">+</button>
                    </div>
                </div>
             </div>
             <div className="mt-8 w-full">
                <button 
                    disabled={!isFormValid || isSubmitting} 
                    onClick={handleCheckBeforeConfirm} 
                    className={`w-full py-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg ${isFormValid && !isSubmitting ? 'bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/90 active:scale-[0.98]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                >
                    {isSubmitting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <>정보 확인하기 {isFormValid && <ChevronRight className="w-4 h-4" />}</>
                    )}
                </button>
             </div>
          </div>

          {/* Confirm Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'confirm' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar">
                <div className="text-center space-y-2 mb-8">
                    <h4 className="text-xl font-bold text-[#1A1A1A]">입력하신 정보가 맞습니까?</h4>
                    <p className="text-sm text-[#C85E53] font-medium leading-relaxed">관리자 승인 후에는 수정이 절대 불가능합니다.</p>
                </div>
                <div className="bg-[#F2EFE7]/50 border border-black/5 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between border-b border-black/5 pb-2">
                        <span className="text-xs text-gray-400">성함 / 뒷번호</span>
                        <span className="text-sm font-bold">{formData.name} / {formData.phone}</span>
                    </div>
                    <div className="flex justify-between border-b border-black/5 pb-2">
                        <span className="text-xs text-gray-400">지인 (카테고리)</span>
                        <span className="text-sm font-bold">{formData.referral}</span>
                    </div>
                    <div className="flex justify-between border-b border-black/5 pb-2">
                        <span className="text-xs text-gray-400">예매 수량</span>
                        <span className="text-sm font-bold">{formData.count}매</span>
                    </div>
                    <div className="flex justify-between pt-2">
                        <span className="text-xs text-gray-400">최종 결제 금액</span>
                        <span className="text-lg font-bold text-[#C85E53]">{ (formData.count * TICKET_PRICE).toLocaleString() }원</span>
                    </div>
                </div>
             </div>
             <div className="mt-8 w-full flex gap-3">
                <button 
                  onClick={() => !isSubmitting && setReserveStage('form')} 
                  disabled={isSubmitting}
                  className="flex-1 py-4 bg-white border border-black/10 text-sm font-bold rounded-xl active:scale-[0.98] transition-all disabled:opacity-50 hover:bg-gray-50"
                >
                  수정
                </button>
                <button 
                  onClick={handleFinalSubmit} 
                  disabled={isSubmitting} 
                  className={`flex-1 py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl flex items-center justify-center active:scale-[0.98] transition-all relative overflow-hidden shadow-lg hover:bg-[#1A1A1A]/90 ${!isSubmitting ? 'gap-2' : ''}`}
                >
                    {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      '제출'
                    )}
                </button>
             </div>
          </div>

          {/* Success Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'success' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar">
                <div className="flex flex-col items-center py-4">
                    <h2 className="text-2xl font-bold text-[#1A1A1A] mb-1">{(formData.count * TICKET_PRICE).toLocaleString()}원</h2>
                    <p className="text-sm text-gray-500 font-medium">1매 10,000원 × {formData.count}매</p>
                </div>
                <div className="w-full border-t border-black/5 my-2"></div>
                <div className="flex flex-col items-center text-center py-5">
                    <p className="text-sm font-bold text-[#1A1A1A] mb-2">보내시는 분 성함 확인!</p>
                    <p className="text-xl font-bold text-[#C85E53] mb-2">"{formData.name}{formData.phone}"</p>
                    <p className="text-[11px] text-gray-400 font-medium">* 위 문구와 다를 시 입금 확인이 지연될 수 있습니다.</p>
                </div>
                <div className="w-full border-t border-black/5 my-2"></div>
                <div className="flex items-center justify-between py-4 px-2">
                    <div className="space-y-1">
                        <span className="bg-[#FAE100] text-[#3B1E1E] text-[10px] font-bold px-1.5 py-0.5 rounded inline-block">카카오뱅크</span>
                        <p className="text-xl font-bold font-mono text-[#1A1A1A] tracking-tighter mt-1">3333-00-0000000</p>
                        <p className="text-xs text-gray-400 font-medium">예금주: 안성준</p>
                    </div>
                    <button 
                        onClick={() => { navigator.clipboard.writeText("카카오뱅크 3333-00-0000000 안성준"); setIsCopied(true); setTimeout(() => setIsCopied(false), 2000); }}
                        className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center hover:bg-[#1A1A1A] hover:text-white transition-all active:scale-95 group/copy"
                    >
                        {isCopied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5 text-gray-400 group-hover/copy:text-white" />}
                    </button>
                </div>
             </div>
             <div className="mt-4 w-full">
                <button onClick={() => setReserveStage('finalGuide')} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all shadow-lg active:scale-[0.98]">
                    안내사항 숙지
                </button>
             </div>
          </div>

          {/* Final Guide Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'finalGuide' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center items-center text-center overflow-y-auto custom-scrollbar">
                
                <div className="bg-gray-50 border border-black/5 rounded-2xl p-6 w-full mb-8">
                     <span className="bg-[#FAE100] text-[#3B1E1E] text-[10px] font-bold px-1.5 py-0.5 rounded inline-block mb-2">카카오뱅크</span>
                     <p className="text-xl font-bold font-mono text-[#1A1A1A] tracking-tighter mb-1">3333-00-0000000</p>
                     <p className="text-xs text-gray-500 font-bold">예금주: 안성준</p>
                </div>

                <div className="space-y-6">
                    <h3 className="text-xl font-bold text-[#1A1A1A]">계좌 입금이 완료되었나요?</h3>
                    <p className="text-sm text-[#1A1A1A]/70 font-medium leading-relaxed">
                        ※ 입금 이후 티켓 발급하기를 클릭하여<br/>
                        당일에 확인 가능한 모바일 티켓을 발급해주세요
                    </p>
                </div>

             </div>
             <div className="mt-8 w-full">
                <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all shadow-lg active:scale-[0.98]">
                    처음으로 돌아가기
                </button>
             </div>
          </div>

          {/* Lookup Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'lookup' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="flex-1 flex flex-col justify-center gap-6">
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1A1A1A]/70">예매자 성함</label>
                        <input type="text" placeholder="홍길동" value={lookupData.name} onChange={(e) => setLookupData(prev => ({...prev, name: e.target.value}))} className={`w-full bg-white/80 border rounded-xl px-4 py-4 text-sm focus:outline-none ${lookupData.name && !isLookupNameValid ? 'border-red-400' : 'border-black/10'}`} />
                        {lookupData.name && !isLookupNameValid && (
                             <p className="text-xs text-red-500 font-medium pl-1 mt-1">숫자 및 특수기호는 불가합니다</p>
                        )}
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1A1A1A]/70">연락처 뒷번호 4자리</label>
                        <input type="tel" maxLength={4} placeholder="1234" value={lookupData.phone} onChange={(e) => setLookupData(prev => ({...prev, phone: e.target.value.replace(/[^0-9]/g, '')}))} className="w-full bg-white/80 border border-black/10 rounded-xl px-4 py-4 text-sm tracking-widest focus:outline-none" />
                    </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 flex gap-3">
                    <AlertCircle className="w-5 h-5 text-gray-400 shrink-0" />
                    <p className="text-[11px] text-gray-500 leading-relaxed">입금 확인은 수동으로 진행되며, 입금 후 최대 24시간이 소요될 수 있습니다.</p>
                </div>
             </div>
             <div className="mt-8 w-full">
                <button onClick={handleLookup} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 hover:bg-[#1A1A1A]/90 active:scale-[0.98]">
                    정보 확인하기 <ChevronRight className="w-4 h-4" />
                </button>
             </div>
          </div>

          {/* Loading Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'checkLoading' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col items-center justify-center gap-10">
                <div className="flex flex-col items-center gap-2">
                     <p className="text-[10px] text-[#1A1A1A]/60 font-bold tracking-[0.2em] uppercase">2026.02.14 SAT | 적옥춘 VOL.2</p>
                     <h3 className="text-2xl font-black text-[#1A1A1A]">{lookupData.name} {lookupData.phone}</h3>
                </div>
                
                <div className="relative">
                    <Loader2 className="w-12 h-12 text-[#1A1A1A] animate-spin" />
                </div>

                <div className="bg-gray-50 px-6 py-3 rounded-full">
                    <p className="text-xs font-bold text-gray-500 animate-pulse">현재 승인 확인 중 입니다</p>
                </div>
             </div>
          </div>

          {/* Result Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'result' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             {/* ADDED: overflow-y-auto to allow scrolling on small screens if content overflows, preventing button cut-off */}
             <div className="flex-1 flex flex-col items-center justify-center gap-8 overflow-y-auto custom-scrollbar">
                {lookupResult?.isApproved ? (
                    <>
                        <div className="text-center mb-2 shrink-0">
                            <h4 className="text-sm md:text-base font-bold tracking-widest text-[#1A1A1A] uppercase">
                                2026.02.14 SAT | 적옥춘 VOL.2
                            </h4>
                        </div>
                        
                        {/* REPLACED: Simple card with Ticket Visual from Intro Stage */}
                        <div className="relative flex w-full max-w-[360px] aspect-[2.4/1] select-none drop-shadow-[0_20px_25px_rgba(0,0,0,0.06)] shrink-0">
                            {/* Left Side (Main) - UPDATED LAYOUT & COLOR */}
                            <div className="flex-[3] bg-white rounded-l-3xl relative flex items-center justify-between px-8">
                                <div className="flex flex-col items-center gap-1">
                                    {/* Name */}
                                    <h2 className="text-2xl font-black text-[#5A5A5A] tracking-tight">{lookupResult.name}</h2>
                                    {/* Phone */}
                                    <span className="text-xs font-bold text-[#9A9A9A] tracking-widest">{lookupResult.phone}</span>
                                </div>
                                
                                <div className="flex flex-col items-center gap-1">
                                    {/* Count Value */}
                                    <span className="text-2xl font-black text-[#5A5A5A] leading-none">
                                        {lookupResult.count}<span className="text-sm font-bold ml-1">매</span>
                                    </span>
                                    {/* Count Label */}
                                    <span className="text-xs font-bold text-[#9A9A9A]">예매 수량</span>
                                </div>
                                <div className="absolute right-0 top-6 bottom-6 border-r-[1.5px] border-dashed border-[#E5E5E5]"></div>
                            </div>

                            {/* Right Side (Stub) */}
                            <div className="flex-1 bg-white rounded-r-3xl flex items-center justify-center">
                                <ScanBarcode className="w-10 h-10 text-[#9A9A9A] opacity-80" strokeWidth={1.2} />
                            </div>
                        </div>
                        
                        <div className="text-center shrink-0">
                            <p className="text-xs text-gray-400 font-medium bg-gray-50 px-4 py-2 rounded-full">
                                본 페이지를 캡쳐하여 당일 현장 관계자에게 보여주세요
                            </p>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-6 py-10 text-center">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center animate-pulse">
                            <Loader2 className="w-10 h-10 text-gray-300 animate-spin" />
                        </div>
                        <h4 className="text-xl font-bold text-[#1A1A1A]">입금 확인 중입니다</h4>
                        <p className="text-sm text-gray-500">입금 내역을 확인하고 있습니다. 조금만 더 기다려 주세요!</p>
                    </div>
                )}
             </div>
             <div className="mt-8 w-full shrink-0">
                <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all shadow-lg active:scale-[0.98]">
                    닫기
                </button>
             </div>
          </div>
        </div>

        {/* Location Card */}
        <div id="location-card" className="order-2 md:order-1 group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-[40px] p-10 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[420px] flex flex-col shadow-xl">
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-4">찾아오시는 길 - 펄스 라이브홀</h3>
            <p className="text-sm text-gray-600 leading-relaxed w-full font-medium whitespace-pre-wrap">
              {`도로명 주소 : 서울특별시 서초구 주흥길 12 B1\n지번 주소 : 서울특별시 서초구 반포동 741 B1\n강남 교보타워 사거리 인근,\n9호선 신논현역 1번출구 도보 350m`}
            </p>
          </div>
          <div className="flex-1 w-full mt-8 rounded-3xl overflow-hidden relative border border-black/5 bg-gray-100 shadow-inner">
             <iframe width="100%" height="100%" frameBorder="0" title="Location Map" scrolling="no" src="https://maps.google.com/maps?q=서울특별시+서초구+주흥길+12&hl=ko&z=16&output=embed" className="w-full h-full opacity-90 transition-all duration-500 grayscale-[20%] hover:grayscale-0" />
          </div>
        </div>

        {/* Members Card - UPDATED ANIMATION */}
        <div id="members-card" className="order-3 group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-[40px] p-10 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[500px] flex flex-col shadow-xl">
          <div className="relative z-10 mb-8">
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-6">밴드 구성원</h3>
            <div className="space-y-2 text-sm text-[#1A1A1A]/80 font-medium leading-relaxed">
              <p>보컬 - 강정은,공지윤,고예은,이정대,최영훈,김선우,이혁준</p>
              <p>드럼 - 안성준,윤태훈,박이다,한지성</p>
              <p>기타 - 류보현,안성준</p>
              <p>건반 - 이주영,안소희</p>
              <p>베이스 - 강정구,이서린</p>
            </div>
          </div>
          
          <div className="flex-1 flex items-center justify-center gap-6 select-none relative h-48">
              {/* Guitar */}
              <div className="w-16 h-16 bg-white rounded-full border border-black/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center justify-center animate-float" style={{ animationDuration: '6s' }}>
                  <Guitar className="w-6 h-6 text-[#1A1A1A]/80" strokeWidth={1.5} />
              </div>
              {/* Mic */}
              <div className="w-16 h-16 bg-white rounded-full border border-black/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center justify-center animate-float" style={{ animationDuration: '7s', animationDelay: '1s' }}>
                  <Mic className="w-6 h-6 text-[#1A1A1A]/80" strokeWidth={1.5} />
              </div>
              {/* Drum */}
              <div className="w-16 h-16 bg-white rounded-full border border-black/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center justify-center animate-float" style={{ animationDuration: '8s', animationDelay: '2s' }}>
                  <Drum className="w-6 h-6 text-[#1A1A1A]/80" strokeWidth={1.5} />
              </div>
          </div>
        </div>

        {/* Playlist Card - UPDATED COLOR & ANIMATION */}
        <div id="playlist-card" className="order-4 group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-[40px] p-10 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[500px] flex flex-col shadow-xl">
          <div className="relative z-10 w-full mb-10">
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-8">플레이 리스트</h3>
            <div className="flex flex-col gap-8 text-sm text-[#1A1A1A]/60 font-medium leading-relaxed">
              <div>
                <span className="text-[#1A1A1A] font-black text-lg block mb-2">SET.1</span>
                <p>등대</p>
                <p>FIND ME</p>
              </div>
              <div>
                <span className="text-[#1A1A1A] font-black text-lg block mb-2">SET.2</span>
                <p>VALERIE</p>
                <p>타잔</p>
                <p>BOULEVARD OF BROKEN DREAMS</p>
                <p>DON'T LOOK BACK IN ANGER</p>
              </div>
              <div>
                <span className="text-[#1A1A1A] font-black text-lg block mb-2">SET.3</span>
                <p>시퍼런 봄</p>
                <p>꽃에 망령</p>
                <p>계속 웃을 순 없어</p>
                <p>숙명</p>
              </div>
              <div>
                <span className="text-[#1A1A1A] font-black text-lg block mb-2">SET.4</span>
                <p>항해</p>
                <p>ㅈㅣㅂ</p>
                <p>불꽃놀이</p>
                <p>DROWNING</p>
              </div>
            </div>
          </div>
          
          {/* PLAYER WIDGET AREA */}
          <div className="flex-1 w-full flex flex-col items-center justify-end relative select-none overflow-hidden pb-4">
             {/* Container for the list */}
             <div className="w-full max-w-[280px] flex flex-col-reverse gap-3">
                 {[1, 2, 3].map((item, i) => {
                     // Animation: Enter sequence (0, 1, 2) | Exit sequence (2, 1, 0)
                     const enterDelay = i * 200;
                     const exitDelay = (2 - i) * 200;
                     const delay = isListExpanded ? enterDelay : exitDelay;

                     return (
                         <div 
                            key={i} 
                            className={`flex items-center gap-3 p-3 rounded-2xl border backdrop-blur-sm transition-all duration-700 ease-in-out`}
                            style={{ 
                                transform: isListExpanded ? 'translateY(0)' : 'translateY(40px)',
                                opacity: isListExpanded ? 1 : 0,
                                transitionDelay: `${delay}ms`,
                                // Styles
                                backgroundColor: i === 0 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)',
                                borderColor: i === 0 ? 'rgba(0,0,0,0.05)' : 'transparent',
                                boxShadow: i === 0 ? '0 10px 15px -3px rgba(0, 0, 0, 0.05)' : 'none',
                                zIndex: 10 - i
                            }}
                         >
                            <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                                 <Music className={`w-4 h-4 text-gray-400`} />
                            </div>
                            <div className="flex-1 space-y-2">
                                <div className={`h-2 rounded-full ${i === 0 ? 'bg-gray-500 w-3/4' : 'bg-gray-300 w-1/2'}`}></div>
                                <div className="h-1.5 bg-gray-200 rounded-full w-1/3"></div>
                            </div>
                            {i === 0 && (
                                <div className="flex gap-[2px] items-end h-3 px-1">
                                    <div className="w-0.5 bg-gray-400 animate-[music-bar_0.6s_infinite] h-full"></div>
                                    <div className="w-0.5 bg-gray-400 animate-[music-bar_0.8s_infinite] h-2"></div>
                                    <div className="w-0.5 bg-gray-400 animate-[music-bar_0.7s_infinite] h-3"></div>
                                </div>
                            )}
                         </div>
                     );
                 })}
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Features;