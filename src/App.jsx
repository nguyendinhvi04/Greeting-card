import React, { useState, useEffect, useRef } from 'react';

const defaultConfig = {
  greeting_title: 'Chúc Mừng Ngày 8/3',
  recipient_name: 'Gửi xinh iu,',
  message_content: 'Gửi em. Khi ở độ tuổi đẹp nhất, hãy yêu thương bản thân mình thật tốt,\nhãy sống với vẻ đẹp riêng của mình và nở rộ như một bông hoa.\nTin vào bản thân, chăm sóc bông hoa của em từ tâm đến hình.\nChúc em có một ngày 8/3 thật ý nghĩa luôn mạnh mẽ trên con đường mình chọn.\nChúc em xinh đẹp hơn Mị Nương, Thần tiên tỷ tỷ, Kim Ji-won, tươi vui và ngập tràn hạnh phúc\n\nEm giỏi lắm đấy, trên hết đừng bỏ quên sức khỏe em nhé !',
  sender_name: 'Với tất cả yêu thương 💝',
  background_color: '#fdf2f8',
  primary_color: '#be185d',
  secondary_color: '#ec4899',
  text_color: '#831843',
  envelope_color: '#fda4af',
  font_family: 'Quicksand',
  font_size: 16
};

const TulipSvg = ({ gradientId, color1, color2 }) => (
  <svg width="100%" height="100%" viewBox="0 0 80 100">
    <defs>
      <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: color1 }} />
        <stop offset="100%" style={{ stopColor: color2 }} />
      </linearGradient>
    </defs>
    <ellipse cx="40" cy="35" rx="15" ry="25" fill={`url(#${gradientId})`} />
    <ellipse cx="28" cy="40" rx="12" ry="22" fill={`url(#${gradientId})`} opacity="0.9" />
    <ellipse cx="52" cy="40" rx="12" ry="22" fill={`url(#${gradientId})`} opacity="0.9" />
    <path d="M40 55 Q40 85 38 95" stroke="#228b22" strokeWidth="4" fill="none" />
    <path d="M38 70 Q25 65 20 70" stroke="#228b22" strokeWidth="2" fill="none" />
    <ellipse cx="22" cy="69" rx="7" ry="3" fill="#2d8a2d" transform="rotate(-15 22 69)" />
  </svg>
);

function App() {
  const urlParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const initialTo = urlParams.get('to') || '';
  const initialFrom = urlParams.get('from') || 'Nguyễn Đình Vĩ';
  const hasParams = urlParams.has('to') || urlParams.has('from');

  const [step, setStep] = useState(hasParams ? 'card' : 'input');
  const [inputTo, setInputTo] = useState(initialTo);
  const [inputFrom, setInputFrom] = useState(initialFrom);

  const [isOpened, setIsOpened] = useState(false);
  const [config, setConfig] = useState({
    ...defaultConfig,
    recipient_name: initialTo ? `Gửi ${initialTo},` : defaultConfig.recipient_name,
    sender_name: initialFrom ? initialFrom : 'Nguyễn Đình Vĩ'
  });
  const [petals, setPetals] = useState([]);
  const [typedMessage, setTypedMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typewriterTimeout = useRef(null);

  // Expose config mapping to elementSdk if it exists
  useEffect(() => {
    if (window.elementSdk && window.elementSdk.init) {
      window.elementSdk.init({
        defaultConfig,
        onConfigChange: (newConfig) => {
          setConfig(prev => ({ ...prev, ...newConfig }));
        },
        mapToCapabilities: (cfg) => {
          return {
            recolorables: [
              {
                get: () => cfg.background_color || defaultConfig.background_color,
                set: (value) => {
                  cfg.background_color = value;
                  window.elementSdk.setConfig({ background_color: value });
                }
              },
              {
                get: () => cfg.envelope_color || defaultConfig.envelope_color,
                set: (value) => {
                  cfg.envelope_color = value;
                  window.elementSdk.setConfig({ envelope_color: value });
                }
              },
              {
                get: () => cfg.text_color || defaultConfig.text_color,
                set: (value) => {
                  cfg.text_color = value;
                  window.elementSdk.setConfig({ text_color: value });
                }
              },
              {
                get: () => cfg.primary_color || defaultConfig.primary_color,
                set: (value) => {
                  cfg.primary_color = value;
                  window.elementSdk.setConfig({ primary_color: value });
                }
              },
              {
                get: () => cfg.secondary_color || defaultConfig.secondary_color,
                set: (value) => {
                  cfg.secondary_color = value;
                  window.elementSdk.setConfig({ secondary_color: value });
                }
              }
            ],
            borderables: [],
            fontEditable: {
              get: () => cfg.font_family || defaultConfig.font_family,
              set: (value) => {
                cfg.font_family = value;
                window.elementSdk.setConfig({ font_family: value });
              }
            },
            fontSizeable: {
              get: () => cfg.font_size || defaultConfig.font_size,
              set: (value) => {
                cfg.font_size = value;
                window.elementSdk.setConfig({ font_size: value });
              }
            }
          };
        },
        mapToEditPanelValues: (cfg) => {
          return new Map([
            ['greeting_title', cfg.greeting_title || defaultConfig.greeting_title],
            ['recipient_name', cfg.recipient_name || defaultConfig.recipient_name],
            ['message_content', cfg.message_content || defaultConfig.message_content],
            ['sender_name', cfg.sender_name || defaultConfig.sender_name]
          ]);
        }
      });
    }

    // Set body font family
    document.body.style.fontFamily = `${config.font_family}, sans-serif`;
  }, [config.font_family]); // added config.font_family dependency to properly update DOM

  const handleStart = () => {
    setConfig(prev => ({
      ...prev,
      recipient_name: inputTo ? `Gửi ${inputTo},` : 'Gửi người phụ nữ tuyệt vời,',
      sender_name: inputFrom || 'Nguyễn Đình Vĩ'
    }));
    setStep('card');
  };

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?to=${encodeURIComponent(inputTo)}&from=${encodeURIComponent(inputFrom)}`
    : '';

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Thiệp mừng 8/3',
          text: `Một tấm thiệp yêu thương từ ${inputFrom || 'Nguyễn Đình Vĩ'} gửi đến ${inputTo || 'bạn'}!`,
          url: shareUrl
        });
      } catch (e) {
        console.log("Share failed or canceled", e);
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      alert('Đã copy link thiệp để chia sẻ!');
    }
  };

  const typeWriter = (text, speed = 30) => {
    return new Promise((resolve) => {
      let i = 0;
      setTypedMessage('');

      const type = () => {
        if (i < text.length) {
          const char = text.charAt(i);
          setTypedMessage(prev => prev + char);
          i++;
          typewriterTimeout.current = setTimeout(type, speed);
        } else {
          resolve();
        }
      };
      type();
    });
  };

  const createPetals = () => {
    const newPetals = [];
    const petalChars = ['🌸', '🌺', '💮', '🏵️', '💐', '🌷', '🌹', '💕'];
    for (let i = 0; i < 20; i++) {
      newPetals.push({
        id: Date.now() + i,
        char: petalChars[Math.floor(Math.random() * petalChars.length)],
        left: Math.random() * 100 + '%',
        fontSize: (Math.random() * 15 + 15) + 'px',
        animationDuration: (Math.random() * 3 + 4) + 's',
        animationDelay: (Math.random() * 2) + 's',
        timeout: i * 200
      });
    }

    // Add them progressively
    newPetals.forEach(petal => {
      setTimeout(() => {
        setPetals(prev => [...prev, petal]);
        setTimeout(() => {
          setPetals(prev => prev.filter(p => p.id !== petal.id));
        }, 7000);
      }, petal.timeout);
    });
  };

  const openEnvelope = async () => {
    if (isOpened) return;
    setIsOpened(true);
    setIsTyping(true);

    createPetals();

    // The CSS animations map to isOpened boolean (flap open, letter revealed).
    // Wait for envelope animations before typing
    await new Promise(r => setTimeout(r, 1000));

    await typeWriter(config.message_content, 25);
    setIsTyping(false);
  };

  const closeEnvelope = () => {
    if (typewriterTimeout.current) {
      clearTimeout(typewriterTimeout.current);
    }
    setIsOpened(false);
    setIsTyping(false);
    setTypedMessage('');
  };

  const backgroundStyle = {
    background: `linear-gradient(135deg, ${config.background_color} 0%, #fce7f3 25%, #fbcfe8 50%, #f9a8d4 75%, #f472b6 100%)`
  };

  if (step === 'input') {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-4" style={backgroundStyle}>
        {/* Floating background petals for input step */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
          <div className="flower flower-1" style={{ top: '10%', left: '10%', fontSize: '2rem' }}>🌸</div>
          <div className="flower flower-2" style={{ top: '20%', right: '15%', fontSize: '1.5rem' }}>🌷</div>
          <div className="flower flower-3" style={{ bottom: '15%', left: '20%', fontSize: '2.5rem' }}>🌺</div>
          <div className="flower flower-4" style={{ bottom: '25%', right: '10%', fontSize: '2rem' }}>🌹</div>
        </div>

        <div className="max-w-md w-full bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-2xl z-10 border border-white/50 text-center">
          <h1 className="script-font text-5xl font-bold mb-2 text-pink-600 drop-shadow-sm">Mừng ngày Quốc tế Phụ Nữ 8/3</h1>

          <div className="space-y-5 text-left mb-8">
            <div>
              <label className="block text-sm font-semibold text-pink-800 mb-1 ml-1" htmlFor="inputTo">Ghi tên người đẹp ở dưới:</label>
              <input
                id="inputTo"
                type="text"
                value={inputTo}
                onChange={(e) => setInputTo(e.target.value)}
                placeholder="..."
                className="w-full px-4 py-3 border-2 border-pink-100 rounded-xl focus:outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100 transition-all bg-white/70"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-pink-800 mb-1 ml-1" htmlFor="inputFrom">Người gửi thiệp:</label>
              <p className='script-font text-2xl font-bold mb-2 text-pink-600 drop-shadow-sm' >Đình Vĩ</p>
            </div>
          </div>

          <button
            onClick={handleStart}
            className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-bold text-lg shadow-[0_5px_20px_rgba(236,72,153,0.4)] hover:shadow-[0_8px_30px_rgba(236,72,153,0.6)] transition-all hover:-translate-y-1 active:translate-y-0"
          >
            Mở Thiệp 💌
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-full w-full overflow-auto"
      style={backgroundStyle}
    >
      <div className="min-h-screen w-full relative flex flex-col items-center justify-center p-4 py-8">
        {/* Back button */}
        {!hasParams && (
          <button
            onClick={() => setStep('input')}
            className="absolute top-4 left-4 z-40 bg-white/50 hover:bg-white/80 backdrop-blur-sm text-pink-800 px-4 py-2 rounded-lg font-medium transition-colors border border-white drop-shadow-sm flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            Sửa tên hoa
          </button>
        )}

        {/* Title */}
        <h1
          className="script-font text-4xl sm:text-5xl md:text-6xl font-bold text-center mb-8 drop-shadow-lg"
          style={{ color: config.primary_color }}
        >
          {config.greeting_title}
        </h1>

        {/* Floating Flowers */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Rose 1 - Top Left */}
          <div className="flower flower-1" style={{ top: '10%', left: '5%' }}>
            <svg width="60" height="60" viewBox="0 0 100 100">
              <defs>
                <radialGradient id="rose1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" style={{ stopColor: '#ff6b9d' }} />
                  <stop offset="100%" style={{ stopColor: '#c81e5b' }} />
                </radialGradient>
              </defs>
              <ellipse cx="50" cy="45" rx="18" ry="15" fill="url(#rose1)" />
              <ellipse cx="35" cy="50" rx="15" ry="18" fill="url(#rose1)" opacity="0.9" />
              <ellipse cx="65" cy="50" rx="15" ry="18" fill="url(#rose1)" opacity="0.9" />
              <ellipse cx="42" cy="60" rx="16" ry="14" fill="url(#rose1)" opacity="0.85" />
              <ellipse cx="58" cy="60" rx="16" ry="14" fill="url(#rose1)" opacity="0.85" />
              <ellipse cx="50" cy="55" rx="12" ry="10" fill="#ff8fb3" />
              <path d="M50 70 Q50 90 48 95 Q52 90 50 70" fill="#228b22" />
              <path d="M48 75 Q35 70 30 75" stroke="#228b22" strokeWidth="2" fill="none" />
              <ellipse cx="32" cy="74" rx="8" ry="4" fill="#2d8a2d" transform="rotate(-20 32 74)" />
            </svg>
          </div>

          {/* Tulip 1 - Top Right (Original) */}
          <div className="flower flower-2" style={{ top: '8%', right: '8%', width: '55px', height: '70px' }}>
            <TulipSvg gradientId="tulip-orig" color1="#ff69b4" color2="#db2777" />
          </div>

          {/* Tulip 2 - Middle Left (New) */}
          <div className="flower flower-4" style={{ top: '55%', left: '8%', width: '45px', height: '55px' }}>
            <TulipSvg gradientId="tulip-new1" color1="#f472b6" color2="#be185d" />
          </div>

          {/* Tulip 3 - Bottom Middle (New) */}
          <div className="flower flower-1" style={{ bottom: '8%', left: '45%', width: '60px', height: '75px' }}>
            <TulipSvg gradientId="tulip-new2" color1="#fb7185" color2="#9f1239" />
          </div>

          {/* Tulip 4 - Top Middle (New) */}
          <div className="flower flower-3" style={{ top: '15%', left: '35%', width: '40px', height: '50px' }}>
            <TulipSvg gradientId="tulip-new3" color1="#f9a8d4" color2="#d61f69" />
          </div>

          {/* Daisy - Left Middle */}
          <div className="flower flower-3" style={{ top: '40%', left: '3%' }}>
            <svg width="65" height="65" viewBox="0 0 100 100">
              <g transform="translate(50,50)">
                <ellipse cx="0" cy="-25" rx="8" ry="20" fill="#fff" stroke="#fce7f3" strokeWidth="1" />
                <ellipse cx="0" cy="-25" rx="8" ry="20" fill="#fff" transform="rotate(45)" stroke="#fce7f3" strokeWidth="1" />
                <ellipse cx="0" cy="-25" rx="8" ry="20" fill="#fff" transform="rotate(90)" stroke="#fce7f3" strokeWidth="1" />
                <ellipse cx="0" cy="-25" rx="8" ry="20" fill="#fff" transform="rotate(135)" stroke="#fce7f3" strokeWidth="1" />
                <ellipse cx="0" cy="-25" rx="8" ry="20" fill="#fff" transform="rotate(180)" stroke="#fce7f3" strokeWidth="1" />
                <ellipse cx="0" cy="-25" rx="8" ry="20" fill="#fff" transform="rotate(225)" stroke="#fce7f3" strokeWidth="1" />
                <ellipse cx="0" cy="-25" rx="8" ry="20" fill="#fff" transform="rotate(270)" stroke="#fce7f3" strokeWidth="1" />
                <ellipse cx="0" cy="-25" rx="8" ry="20" fill="#fff" transform="rotate(315)" stroke="#fce7f3" strokeWidth="1" />
                <circle cx="0" cy="0" r="12" fill="#fbbf24" />
              </g>
            </svg>
          </div>
          {/* Rose 2 - Right Middle */}
          <div className="flower flower-4" style={{ top: '35%', right: '5%' }}>
            <svg width="55" height="55" viewBox="0 0 100 100">
              <defs>
                <radialGradient id="rose2" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" style={{ stopColor: '#fda4af' }} />
                  <stop offset="100%" style={{ stopColor: '#e11d48' }} />
                </radialGradient>
              </defs>
              <ellipse cx="50" cy="45" rx="16" ry="13" fill="url(#rose2)" />
              <ellipse cx="37" cy="50" rx="13" ry="16" fill="url(#rose2)" opacity="0.9" />
              <ellipse cx="63" cy="50" rx="13" ry="16" fill="url(#rose2)" opacity="0.9" />
              <ellipse cx="44" cy="58" rx="14" ry="12" fill="url(#rose2)" opacity="0.85" />
              <ellipse cx="56" cy="58" rx="14" ry="12" fill="url(#rose2)" opacity="0.85" />
              <ellipse cx="50" cy="53" rx="10" ry="8" fill="#fecdd3" />
            </svg>
          </div>
          {/* Cherry Blossom - Bottom Left */}
          <div className="flower flower-5" style={{ bottom: '15%', left: '8%' }}>
            <svg width="50" height="50" viewBox="0 0 100 100">
              <g transform="translate(50,50)">
                <ellipse cx="0" cy="-20" rx="12" ry="18" fill="#ffc0cb" opacity="0.9" />
                <ellipse cx="0" cy="-20" rx="12" ry="18" fill="#ffc0cb" transform="rotate(72)" opacity="0.9" />
                <ellipse cx="0" cy="-20" rx="12" ry="18" fill="#ffc0cb" transform="rotate(144)" opacity="0.9" />
                <ellipse cx="0" cy="-20" rx="12" ry="18" fill="#ffc0cb" transform="rotate(216)" opacity="0.9" />
                <ellipse cx="0" cy="-20" rx="12" ry="18" fill="#ffc0cb" transform="rotate(288)" opacity="0.9" />
                <circle cx="0" cy="0" r="8" fill="#ffb6c1" />
                <circle cx="-3" cy="-2" r="2" fill="#ff69b4" />
                <circle cx="3" cy="-2" r="2" fill="#ff69b4" />
                <circle cx="0" cy="3" r="2" fill="#ff69b4" />
              </g>
            </svg>
          </div>
          {/* Carnation - Bottom Right */}
          <div className="flower flower-6" style={{ bottom: '12%', right: '6%' }}>
            <svg width="60" height="60" viewBox="0 0 100 100">
              <defs>
                <radialGradient id="carnation" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" style={{ stopColor: '#f9a8d4' }} />
                  <stop offset="100%" style={{ stopColor: '#ec4899' }} />
                </radialGradient>
              </defs>
              <g transform="translate(50,45)">
                <circle cx="0" cy="0" r="22" fill="url(#carnation)" />
                <circle cx="-8" cy="-8" r="10" fill="#f472b6" />
                <circle cx="8" cy="-8" r="10" fill="#f472b6" />
                <circle cx="-10" cy="5" r="9" fill="#f472b6" />
                <circle cx="10" cy="5" r="9" fill="#f472b6" />
                <circle cx="0" cy="0" r="8" fill="#fce7f3" />
              </g>
              <path d="M50 65 Q50 85 48 95" stroke="#228b22" strokeWidth="3" fill="none" />
            </svg>
          </div>
          {/* Small decorative flowers */}
          <div className="flower flower-1" style={{ top: '25%', left: '15%' }}>
            <svg width="30" height="30" viewBox="0 0 50 50">
              <circle cx="25" cy="25" r="8" fill="#f9a8d4" />
              <circle cx="25" cy="15" r="6" fill="#fbcfe8" />
              <circle cx="33" cy="21" r="6" fill="#fbcfe8" />
              <circle cx="31" cy="31" r="6" fill="#fbcfe8" />
              <circle cx="19" cy="31" r="6" fill="#fbcfe8" />
              <circle cx="17" cy="21" r="6" fill="#fbcfe8" />
            </svg>
          </div>
          <div className="flower flower-2" style={{ top: '60%', right: '12%' }}>
            <svg width="35" height="35" viewBox="0 0 50 50">
              <circle cx="25" cy="25" r="8" fill="#fbbf24" />
              <circle cx="25" cy="13" r="7" fill="#fff" />
              <circle cx="35" cy="20" r="7" fill="#fff" />
              <circle cx="33" cy="32" r="7" fill="#fff" />
              <circle cx="17" cy="32" r="7" fill="#fff" />
              <circle cx="15" cy="20" r="7" fill="#fff" />
            </svg>
          </div>
          {/* Sparkles */}
          <div className="sparkle" style={{ top: '20%', left: '25%', animationDelay: '0s' }}></div>
          <div className="sparkle" style={{ top: '30%', right: '20%', animationDelay: '0.5s' }}></div>
          <div className="sparkle" style={{ top: '50%', left: '10%', animationDelay: '1s' }}></div>
          <div className="sparkle" style={{ bottom: '30%', right: '15%', animationDelay: '1.5s' }}></div>
          <div className="sparkle" style={{ bottom: '20%', left: '20%', animationDelay: '0.7s' }}></div>

          {/* Falling Petals */}
          {petals.map(petal => (
            <div
              key={petal.id}
              className="petal"
              style={{
                left: petal.left,
                fontSize: petal.fontSize,
                animationDuration: petal.animationDuration,
                animationDelay: petal.animationDelay
              }}
            >
              {petal.char}
            </div>
          ))}
        </div>

        {/* Envelope Section */}
        <div className="relative z-30 flex flex-col items-center mt-10">
          <div className="envelope-container mb-6 relative z-20">
            <div className="envelope">
              {/* Envelope Back */}
              <div
                className="envelope-back"
                style={{ background: `linear-gradient(145deg, #fecdd3 0%, ${config.envelope_color} 100%)` }}
              ></div>

              {/* Letter */}
              <div className={`letter ${isOpened ? 'revealed' : ''}`}>
                {isOpened && (
                  <button
                    onClick={closeEnvelope}
                    className="absolute top-2 right-2 sm:top-4 sm:right-4 w-8 h-8 flex items-center justify-center rounded-full bg-pink-100/80 text-pink-600 hover:bg-pink-200 transition-colors z-50 shadow-sm outline-none"
                    aria-label="Đóng thư"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                )}
                {/* Decorative hearts on letter */}
                <div className="heart" style={{ top: '5px', left: '10px' }}>💕</div>
                <div className="heart" style={{ top: '5px', right: '10px' }}>💕</div>
                <div className="heart" style={{ bottom: '5px', left: '10px' }}>🌸</div>
                <div className="heart" style={{ bottom: '5px', right: '10px' }}>🌸</div>

                <div className={`letter-content ${isOpened ? 'show' : ''}`}>
                  <p
                    className="script-font text-lg sm:text-xl mb-3"
                    style={{ color: config.primary_color }}
                  >
                    {config.recipient_name}
                  </p>

                  <div
                    className="typewriter text-sm sm:text-base leading-relaxed mb-4"
                    style={{ color: config.text_color }}
                  >
                    {typedMessage.split('\n').map((line, i) => (
                      <React.Fragment key={i}>
                        {line}
                        {i < typedMessage.split('\n').length - 1 && <br />}
                      </React.Fragment>
                    ))}
                    {isTyping && <span className="typewriter-cursor"></span>}
                  </div>

                  <p
                    className="script-font text-lg sm:text-xl text-right"
                    style={{ color: config.primary_color }}
                  >
                    {config.sender_name}
                  </p>
                </div>
              </div>

              {/* Envelope Front Panels */}
              <div className="absolute inset-0 pointer-events-none rounded-lg overflow-hidden border border-white/20" style={{ zIndex: 10 }}>
                {/* Left Flap */}
                <div className="absolute inset-0 transition-colors" style={{ clipPath: 'polygon(0 0, 50% 50%, 0 100%)', backgroundColor: config.envelope_color, filter: 'brightness(0.98)' }}></div>
                {/* Right Flap */}
                <div className="absolute inset-0 transition-colors" style={{ clipPath: 'polygon(100% 0, 50% 50%, 100% 100%)', backgroundColor: config.envelope_color, filter: 'brightness(0.9)' }}></div>
                {/* Bottom Flap */}
                <div className="absolute inset-0 transition-colors border-t border-white/20" style={{ clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)', backgroundColor: config.envelope_color, filter: 'brightness(0.95)' }}></div>
              </div>

              {/* Envelope Flap */}
              <div
                className={`envelope-flap ${isOpened ? 'open' : ''}`}
                style={{ backgroundColor: config.envelope_color, filter: 'brightness(1.05)' }}
              ></div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <button
              onClick={openEnvelope}
              disabled={isOpened}
              className="open-btn px-8 py-3 rounded-full text-white font-semibold text-lg shadow-[0_5px_20px_rgba(236,72,153,0.3)] transition-transform hover:scale-105 disabled:transform-none"
              style={{ background: `linear-gradient(135deg, ${config.secondary_color} 0%, ${config.primary_color} 100%)` }}
            >
              {isOpened ? (isTyping ? '💌 Đang mở...' : '💝 Đã mở!') : '✨ Mở Lời Chúc ✨'}
            </button>
            <button
              onClick={handleShare}
              className="px-8 py-3 rounded-full bg-white text-pink-600 font-semibold text-lg shadow-[0_5px_20px_rgba(236,72,153,0.3)] border border-pink-200 hover:bg-pink-50 transition-colors flex items-center justify-center gap-2 hover:scale-105 transform transition-transform"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
              Chia Sẻ
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-8 text-pink-700 text-sm opacity-70 text-center relative z-10">
          🌷Ê nha mở là hư điện thoại ráng chịu nghe má 🌷
        </p>
      </div>
    </div>
  );
}

export default App;
