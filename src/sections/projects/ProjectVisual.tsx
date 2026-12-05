const blue = "#65bdeb", pink = "#f16ca6";

export function ProjectVisual({ slug }: { slug: string }) {
  return <div className="project-instrument">
    <div className="instrument-heading"><span>{slug === "orderbook" ? "Matching engine" : slug === "iisy" ? "Inference pipeline" : "Packet inspector"}</span><span>ILLUSTRATION</span></div>
    {slug === "orderbook" ? <>
      <svg viewBox="0 0 420 185" role="img" aria-label="Illustrative buy and sell order depth curves">
        {[35,70,105,140,175].map(y => <path key={y} d={`M30 ${y}H400`} stroke="#34465f" strokeWidth=".6" />)}
        <path d="M30 45H72V58H110V78H150V102H187V142H208V175H30Z" fill="#1595d020" stroke={blue} strokeWidth="2" />
        <path d="M212 175V142H240V114H278V86H320V61H358V44H400V175Z" fill="#ed247a20" stroke={pink} strokeWidth="2" />
        <path d="M210 25V175" stroke="#a2b9d5" strokeDasharray="3 5" />
        <text x="30" y="22" fill={blue}>BID DEPTH</text><text x="305" y="22" fill={pink}>ASK DEPTH</text>
      </svg>
      <div className="order-table"><div><span>BUY ORDERS</span><span>PRICE</span><span>SELL ORDERS</span></div>{[0,1,2].map((n) => <div key={n}><i style={{width:`${80-n*19}%`}} /><b>{(102.4+n*.05).toFixed(2)}</b><i style={{width:`${35+n*22}%`}} /></div>)}</div>
      <div className="instrument-flow"><span>Receive</span><b>→</b><span>Match</span><b>→</b><span>Execute</span></div>
    </> : slug === "iisy" ? <>
      <svg viewBox="0 0 420 220" role="img" aria-label="Illustrative network diagram: packets enter a switch and uncertain classifications continue to an endpoint">
        {[60,110,160].map(y => <g key={y}><path d={`M40 ${y}H135L175 110`} fill="none" stroke={blue} strokeWidth="1.5" /><rect x="20" y={y-9} width="28" height="18" rx="3" fill="#183b58" stroke={blue} /></g>)}
        <rect x="175" y="70" width="95" height="80" rx="6" fill="#172b45" stroke={blue}/><text x="195" y="100" fill="#e4edfa">SWITCH</text><text x="191" y="123" fill={blue}>Small model</text>
        <path d="M270 110H315" stroke={pink} strokeWidth="2"/><path d="M307 104L315 110L307 116" fill="none" stroke={pink}/>
        <rect x="320" y="70" width="85" height="80" rx="6" fill="#30213b" stroke={pink}/><text x="329" y="101" fill="#e4edfa">ENDPOINT</text><text x="330" y="123" fill={pink}>Large model</text>
        <path d="M222 150V180H365V150" stroke="#52657f" strokeDasharray="4 5" fill="none"/>
        <text x="30" y="205" fill="#b5c8e4">PACKETS</text><text x="191" y="205" fill="#b5c8e4">HYBRID CLASSIFICATION</text>
      </svg>
      <div className="model-comparison"><div><span>On the switch</span><strong>Compact</strong><small>Fast initial classification</small></div><div><span>At the endpoint</span><strong>Detailed</strong><small>Additional model capacity</small></div></div>
    </> : <>
      <svg viewBox="0 0 420 145" role="img" aria-label="Illustrative network activity waveform">
        {[30,65,100,135].map(y=><path key={y} d={`M15 ${y}H405`} stroke="#34465f" strokeWidth=".6"/>)}
        <path d="M15 110L35 110L44 75L53 110L80 110L91 37L101 110L125 110L137 80L150 110L173 110L185 20L198 110L221 110L233 60L245 110L270 110L280 43L294 110L320 110L330 80L342 110L363 110L376 55L389 110H405" fill="none" stroke={blue} strokeWidth="2"/>
      </svg>
      <div className="packet-table"><div><span>PROTOCOL</span><span>SOURCE → DESTINATION</span><span>STATE</span></div>{[["TCP","192.0.2.1 → 192.0.2.8","SYN"],["TCP","192.0.2.8 → 192.0.2.1","ACK"],["TCP","192.0.2.1 → 192.0.2.8","DATA"],["TCP","192.0.2.8 → 192.0.2.1","ACK"]].map((row,i)=><div key={i}>{row.map((value,j)=><span key={j}>{value}</span>)}</div>)}</div>
      <div className="instrument-flow"><span>Capture</span><b>→</b><span>Filter</span><b>→</b><span>Analyze</span></div>
    </>}
    <p className="instrument-caption">Concept visualization · sample data, not a live feed</p>
  </div>;
}

export function BoardSketch() {
  return <svg className="board-sketch" viewBox="0 0 300 240" aria-hidden="true">
    <defs><pattern id="board-dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#597a9c" opacity=".35"/></pattern></defs>
    <rect width="300" height="240" fill="url(#board-dots)"/>
    <path d="M52 65L145 35L245 90L155 140Z M52 65V132L155 192L245 140V90 M155 140V192" fill="#1595d00a" stroke="#65bdeb" strokeWidth="1.5"/>
    <path d="M145 35V96L52 132M145 96L245 140M145 96L155 140" fill="none" stroke="#49708e" strokeDasharray="4 5"/>
    <circle cx="52" cy="65" r="7" fill="#1595d0"/><circle cx="245" cy="90" r="7" fill="#ed247a"/><circle cx="155" cy="192" r="7" fill="#1595d0"/>
    <text x="10" y="42" fill="#86c7ed">BUILD</text><text x="209" y="65" fill="#ef91bc">EXPLORE</text><text x="166" y="220" fill="#86c7ed">CONNECT</text>
  </svg>;
}
