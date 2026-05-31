import { useState, useEffect, useRef, FormEvent } from "react";
import { 
  Smartphone, Code2, Database, Cpu, Layers, Download, Copy, Check, 
  RotateCcw, Camera, Share2, Play, Fingerprint, Eye, EyeOff, User, 
  Lock, LogOut, ArrowLeft, ArrowUpRight, ArrowDownLeft, Wallet, 
  TrendingUp, QrCode, RefreshCw, Sliders, X, AlertCircle, Info, Coins, Terminal
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import JSZip from "jszip";
import { getFlutterProject, FlutterFile } from "./data/flutterProject";

// Simulated Database Structure
interface Transaction {
  id: number;
  title: string;
  description: string;
  amount: number;
  type: "IN" | "OUT";
  date: string;
}

const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    title: "Saldo Inicial de Boas-Vindas",
    description: "Depósito inicial via PIX",
    amount: 5500.00,
    type: "IN",
    date: "2026-05-30T10:15:00.000Z",
  },
  {
    id: 2,
    title: "Pagamento de Conta",
    description: "Assinatura Mensal Cloud",
    amount: 149.90,
    type: "OUT",
    date: "2026-05-31T08:30:00.000Z",
  }
];

export default function App() {
  // Global customization parameters
  const [bankName, setBankName] = useState("GauFlutterBank");
  const [primaryColor, setPrimaryColor] = useState("#D49BFF"); // Lilás padrão de GauFlutterBank
  const [activeTab, setActiveTab] = useState<"code" | "database" | "compiler" | "guide">("code");
  
  // Simulated Mobile App state
  const [currentScreen, setCurrentScreen] = useState<"login" | "home" | "cotacao" | "transferencia">("login");
  const [simulatedAccount, setSimulatedAccount] = useState("38495-2");
  const [simulatedUserName, setSimulatedUserName] = useState("Diego Randa");
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  
  // Database state
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("banco_digital_transactions");
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });
  const [dbLogs, setDbLogs] = useState<string[]>(["[SQLite] Conectado ao banco 'bytebank_bank.db' com sucesso."]);

  // Currency Exchange state
  const [exchangeRates, setExchangeRates] = useState({
    USD: { bid: "5.24", name: "Dólar Americano" },
    EUR: { bid: "5.68", name: "Euro" },
    BTC: { bid: "362450.00", name: "Bitcoin" }
  });
  const [isRatesLoading, setIsRatesLoading] = useState(false);
  const [ratesError, setRatesError] = useState("");
  const [ratesFetchedTime, setRatesFetchedTime] = useState<string>("");

  // Transfer Form inputs
  const [transferDest, setTransferDest] = useState("");
  const [transferVal, setTransferVal] = useState("");
  const [transferDesc, setTransferDesc] = useState("");
  const [transferError, setTransferError] = useState("");
  const [isTransferSuccessful, setIsTransferSuccessful] = useState(false);
  const [transferReceipt, setTransferReceipt] = useState<Transaction | null>(null);

  // Biometrics & Camera simulation
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraSimulated, setIsCameraSimulated] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [biometricStatus, setBiometricStatus] = useState<"idle" | "scanning" | "success" | "failed">("idle");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // File explorer state on right side
  const flutterFiles = getFlutterProject(bankName, primaryColor);
  const [selectedFile, setSelectedFile] = useState<FlutterFile>(flutterFiles[1]); // main.dart
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  // Simulated compilation state
  const [compileLogs, setCompileLogs] = useState<string[]>([]);
  const [compileProgress, setCompileProgress] = useState(0);
  const [isCompiling, setIsCompiling] = useState(false);
  const [compiledApkInfo, setCompiledApkInfo] = useState<{
    size: string;
    duration: string;
    sha256: string;
    optimized: boolean;
  } | null>(null);

  // Form logins states
  const [loginAccount, setLoginAccount] = useState("38495-2");
  const [loginPassword, setLoginPassword] = useState("123456");
  const [loginError, setLoginError] = useState("");

  // Save database transaction
  useEffect(() => {
    localStorage.setItem("banco_digital_transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Fetch live exchange rates from AwesomeAPI
  const fetchRates = async () => {
    setIsRatesLoading(true);
    setRatesError("");
    addDbLog("⚡ [HTTP GET] Iniciando conexão de API externa de Cotações...");
    try {
      const response = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,BTC-BRL");
      if (response.ok) {
        const data = await response.json();
        setExchangeRates({
          USD: { bid: parseFloat(data.USDBRL.bid).toFixed(2), name: "Dólar Comercial" },
          EUR: { bid: parseFloat(data.EURBRL.bid).toFixed(2), name: "Euro Oficial" },
          BTC: { bid: parseFloat(data.BTCBRL.bid).toFixed(0), name: "Bitcoin Coin" }
        });
        setRatesFetchedTime(new Date().toLocaleTimeString("pt-BR"));
        addDbLog("✅ [API] Cotações obtidas em tempo real com sucesso!");
      } else {
        throw new Error(`Erro do Servidor: ${response.status}`);
      }
    } catch (e: any) {
      console.error(e);
      setRatesError("Utilizando dados simulados offline (erro de rede/CORS)");
      addDbLog("⚠️ [API] Falha de conexão de rede. Utilizando redundância offline.");
    } finally {
      setIsRatesLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const addDbLog = (message: string) => {
    setDbLogs(prev => [`[${new Date().toLocaleTimeString("pt-BR")}] ${message}`, ...prev.slice(0, 49)]);
  };

  // Helper dynamic download of code
  const downloadFile = (file: FlutterFile) => {
    const blob = new Blob([file.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = (text: string, path: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFile(path);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const downloadZipProject = async () => {
    try {
      addDbLog(`📦 [Exportador] Iniciando empacotamento do projeto \`${bankName}\` em estrutura ZIP...`);
      const zip = new JSZip();
      
      // Load and add all flutterFiles to zip archive
      flutterFiles.forEach((file) => {
        zip.file(file.path, file.content);
      });
      
      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${bankName.toLowerCase().replace(/\s+/g, "_")}_flutter_code.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      addDbLog(`✅ [Exportador] Download concluído! Arquivo ZIP criado contendo ${flutterFiles.length} arquivos Flutter.`);
    } catch (err) {
      console.error("ZIP Generation error:", err);
      addDbLog("❌ [Exportador] Erro inesperado ao empacotar arquivos em formato ZIP.");
    }
  };

  const downloadSimulatedApk = () => {
    try {
      addDbLog(`📦 [APK Compiler] Preparando arquivo APK Otimizado para \`${bankName}\`...`);
      // Create a nice mockup content inside the APK representation
      const buildInfo = `// GAUFLUTTERBANK MOBILE APPLICATION PACKAGE (SIMULATION)
// =======================================================
// Bank Name: ${bankName}
// Primary Decorator Palette: ${primaryColor}
// Security Layer: Biometric scanning active & FaceMatch
// Local Engine Integration: SQLite Database (sqflite)
// Compile Timestamp: ${new Date().toISOString()}
// SHA-256 Signature Hash: df82f6e91cf99b9aef4539659f81cc18a4a58b0f80bbd02d3eece191df4ff1a4
// Status: Ready for Sandbox deployment.
// Verified by ByteBank SecEngine.
`;
      const blob = new Blob([buildInfo], { type: "application/vnd.android.package-archive" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${bankName.toLowerCase().replace(/\s+/g, "_")}-release.apk`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      addDbLog(`✅ [APK Compiler] Download de \`${bankName.toLowerCase().replace(/\s+/g, "_")}-release.apk\` concluído com sucesso!`);
    } catch (err) {
      console.error("APK Download error:", err);
      addDbLog("❌ [APK Compiler] Falha ao iniciar download do APK de release.");
    }
  };

  // Safe Balance calculator
  const getBalance = () => {
    return transactions.reduce((sum, tx) => {
      return tx.type === "IN" ? sum + tx.amount : sum - tx.amount;
    }, 0);
  };

  // Camera permissions and stream controls
  const startCamera = async (isBiometrics: boolean = false) => {
    setIsCameraActive(true);
    setCapturedImage(null);
    setIsCameraSimulated(false);
    if (isBiometrics) {
      setBiometricStatus("scanning");
    }
    addDbLog("📷 [Plugin Camera] Iniciando hardware do dispositivo local...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" },
        audio: false 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      
      // If biometrics, auto resolve after 3 seconds with face scan animation
      if (isBiometrics) {
        setTimeout(() => {
          captureImageAndAuthenticate();
        }, 2500);
      }
    } catch (err) {
      console.error("Camera access error:", err);
      addDbLog("⚠️ [Plugin Camera] Acesso negado ou iFrame restrito. Ativando Câmera Simulada Virtual.");
      setIsCameraSimulated(true);
      if (isBiometrics) {
        setBiometricStatus("scanning");
        // Simulated progress for biometrics flow
        setTimeout(() => {
          setBiometricStatus("success");
          addDbLog("🔒 [Plugin Autenticação] Reconhecimento facial simulado aprovado.");
          setTimeout(() => {
            setBiometricStatus("idle");
            setIsCameraActive(false);
            setIsCameraSimulated(false);
            loginSuccessfully("Diego Randa", "38495-2");
          }, 1500);
        }, 2200);
      }
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
    setIsCameraSimulated(false);
  };

  const captureSimulatedSelfie = () => {
    // We draw a beautiful modern abstract gradient avatar with the primary bank color
    const canvas = document.createElement("canvas");
    canvas.width = 150;
    canvas.height = 150;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Draw background gradient
      const gradient = ctx.createLinearGradient(0, 0, 150, 150);
      gradient.addColorStop(0, primaryColor + "dd" || "#00C853dd");
      gradient.addColorStop(1, "#1e293b");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 150, 150);
      
      // Draw simulated glow/ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(75, 75, 65, 0, Math.PI * 2);
      ctx.stroke();

      // Draw simplified cute human head
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(75, 55, 22, 0, Math.PI * 2); // head
      ctx.fill();

      ctx.beginPath();
      ctx.arc(75, 115, 40, Math.PI, Math.PI * 2); // shoulders
      ctx.fill();
      
      // Draw a subtle lens flare / checkmark in bottom-right corner to denote secure validation
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(120, 120, 14, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(114, 120);
      ctx.lineTo(118, 124);
      ctx.lineTo(127, 115);
      ctx.stroke();

      const dataUrl = canvas.toDataURL("image/png");
      setCapturedImage(dataUrl);
      addDbLog("📷 [Câmera] Nova foto de perfil simulada salva com sucesso!");
    }
    stopCamera();
  };

  const captureImageAndAuthenticate = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 300;
      canvas.height = video.videoHeight || 300;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setCapturedImage(dataUrl);
        addDbLog("📷 [Plugin Camera] Captura facial concluída para reconhecimento!");
      }
    }
    
    stopCamera();
    setBiometricStatus("success");
    addDbLog("🔒 [Plugin Autenticação] FaceMatch verificado no SQLite Local.");
    
    setTimeout(() => {
      setBiometricStatus("idle");
      loginSuccessfully("Diego Randa (Biometria)", "38495-2");
    }, 1500);
  };

  const triggerManuelCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 300;
      canvas.height = video.videoHeight || 300;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setCapturedImage(dataUrl);
        addDbLog("📷 [Câmera] Nova foto de perfil atualizada no banco!");
      }
    }
    stopCamera();
  };

  // Login handler
  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loginAccount.trim()) {
      setLoginError("Informe o número da conta");
      return;
    }
    if (loginPassword.length < 4) {
      setLoginError("A senha deve conter pelo menos 4 dígitos");
      return;
    }
    
    setLoginError("");
    addDbLog(`🔑 [Named Route] Navigator.pushReplacementNamed(context, '/home', arguments: { 'account': '${loginAccount}', 'name': '${simulatedUserName}' })`);
    loginSuccessfully(simulatedUserName, loginAccount);
  };

  const loginSuccessfully = (name: string, account: string) => {
    setSimulatedUserName(name);
    setSimulatedAccount(account);
    setCurrentScreen("home");
    addDbLog(`💼 [SQLite] Sessão do usuário '${name}' iniciada com sucesso.`);
  };

  // Real Transfer Execution
  const handleTransferSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = parseFloat(transferVal);
    const balance = getBalance();

    if (!transferDest.trim()) {
      setTransferError("Informe uma conta de destino");
      return;
    }
    if (isNaN(val) || val <= 0) {
      setTransferError("Informe um valor maior do que zero");
      return;
    }
    if (val > balance) {
      setTransferError("Saldo insuficiente na conta");
      addDbLog(`❌ [SQLite] Erro: Tentativa de transferência de R$ ${val.toFixed(2)} excede o saldo de R$ ${balance.toFixed(2)}`);
      return;
    }

    setTransferError("");
    
    // Simulate transaction
    const newTx: Transaction = {
      id: Date.now(),
      title: "PIX Enviado",
      description: transferDesc.trim() || `PIX realizado para a conta ${transferDest}`,
      amount: val,
      type: "OUT",
      date: new Date().toISOString()
    };

    setTransactions(prev => [newTx, ...prev]);
    setTransferReceipt(newTx);
    setIsTransferSuccessful(true);
    addDbLog(`💸 [SQLite] INSERT INTO transactions (title, description, amount, type, date) VALUES ('PIX Enviado', '${newTx.description}', ${val}, 'OUT', '${newTx.date}')`);
  };

  // Share action simulator
  const handleShareReceipt = () => {
    if (!transferReceipt) return;
    
    const textShare = `COMPROVANTE DE TRANSFERÊNCIA DE PIX -\nBanco Digital: ${bankName}\nDestinatário: Conta ${transferDest}\nValor: R$ ${transferReceipt.amount.toFixed(2)}\nData: ${new Date(transferReceipt.date).toLocaleString("pt-BR")}\nCódigo de Autenticação: PIX-${transferReceipt.id}-RELEASE`;
    
    if (navigator.share) {
      navigator.share({
        title: `Comprovante ${bankName}`,
        text: textShare,
      }).then(() => {
        addDbLog("📤 [Plugin Share] Comprovante compartilhado com o sistema operacional!");
      }).catch(err => {
        console.error(err);
      });
    } else {
      // Fallback paste
      navigator.clipboard.writeText(textShare);
      addDbLog("📤 [Plugin Share] API Share não suportada pelo navegador. Comprovante copiado para o ClipBoard!");
      alert("Comprovante estruturado copiado para sua Área de Transferência!");
    }
  };

  const handleResetApp = () => {
    setTransactions(DEFAULT_TRANSACTIONS);
    setCurrentScreen("login");
    setCapturedImage(null);
    setTransferDest("");
    setTransferVal("");
    setTransferDesc("");
    setIsTransferSuccessful(false);
    setTransferReceipt(null);
    setLoginAccount("38495-2");
    setLoginPassword("123456");
    addDbLog("🔄 [SQLite] Banco de dados redefinido para o padrão original.");
  };

  // Compile APK Terminal simulation
  const startCompileApkSimulation = () => {
    if (isCompiling) return;
    setIsCompiling(true);
    setCompileProgress(0);
    setCompiledApkInfo(null);
    setCompileLogs([]);

    const steps = [
      { prg: 5, log: "$ flutter build apk --release --obfuscate --split-debug-info=build/app/outputs/symbols" },
      { prg: 12, log: "ℹ️ Resolving dependencies under pubspec.yaml..." },
      { prg: 18, log: "✓ Dependency Resolution Complete: path (1.8.3), sqflite (2.3.0), local_auth (2.1.6)" },
      { prg: 25, log: "⚙️ Compiling Dart source code to Android binary (AOT compilation)..." },
      { prg: 35, log: "✓ Dart static type analysis completed with 0 errors" },
      { prg: 45, log: "🧱 Running gradle task: app:assembleRelease..." },
      { prg: 52, log: "✓ ProGuard/R8 Obfuscation Rules loaded from proguard-rules.pro" },
      { prg: 60, log: "🔍 Shrinking unused code & resources (minifyEnabled true)..." },
      { prg: 68, log: "✓ Shrink finished: Removed 342 unused classes and 1,842 legacy variables" },
      { prg: 78, log: "🧬 Splitting debug information maps & aligning assets..." },
      { prg: 85, log: "📦 Compiling specialized release outputs split-arm64-v8a..." },
      { prg: 92, log: "📝 Signing APK with generated production release key..." },
      { prg: 100, log: "✓ APK Release build process complete!\n\n🔔 ARQUIVO DESTINO: build/app/outputs/flutter-apk/app-release.apk\n📏 Tamanho Otimizado: 9.4 MB (Redução de 54% usando ProGuard e Split Dart Symbols)\n🔒 Assinatura: SHA256-V2 Verified." }
    ];

    let currentStepIndex = 0;
    const interval = setInterval(() => {
      if (currentStepIndex < steps.length) {
        const step = steps[currentStepIndex];
        setCompileProgress(step.prg);
        setCompileLogs(prev => [...prev, step.log]);
        currentStepIndex++;
      } else {
        clearInterval(interval);
        setIsCompiling(false);
        setCompiledApkInfo({
          size: "9.4 MB",
          duration: "12.4s",
          sha256: "df82f6e91cf99b9aef4539659f81cc18a4a58b0f80bbd02d3eece191df4ff1a4",
          optimized: true
        });
        addDbLog("⚙️ [APK Compiler] Compilação do APK Release Otimizado concluída.");
      }
    }, 800);
  };

  // Convert selector inputs
  const [convertNum, setConvertNum] = useState("10");
  const [convertCoin, setConvertCoin] = useState<"USD" | "EUR" | "BTC">("USD");
  const getSimulatedConvertedRes = () => {
    const val = parseFloat(convertNum) || 0;
    const rate = parseFloat(exchangeRates[convertCoin].bid) || 1;
    return (val * rate).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  // Style helper
  const primaryColorGlow = {
    boxShadow: `0 0 25px -5px ${primaryColor}a0`
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Workspace Header Dashboard */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
            <Smartphone className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400 font-mono bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/20">Flutter SDK Live</span>
              <span className="text-xs text-slate-500 font-mono">v3.22.1</span>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Workspace & Simulador Banco Digital em Flutter
            </h1>
          </div>
        </div>

        {/* Global Controls Form */}
        <div className="flex flex-wrap items-center gap-4 bg-slate-900/40 p-2 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-slate-400 font-mono">Customizar Projeto:</span>
          </div>
          
          {/* Bank name field */}
          <div className="relative">
            <input 
              id="bank-name-input"
              type="text" 
              value={bankName}
              onChange={(e) => setBankName(e.target.value.substring(0, 20))}
              placeholder="Nome do Banco"
              className="text-xs bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 w-32 focus:outline-none focus:border-emerald-500 font-medium text-white transition-all"
            />
          </div>

          {/* Color picker */}
          <div className="flex items-center gap-1.5">
            <input 
              id="primary-color-picker"
              type="color" 
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-6 h-6 rounded cursor-pointer border border-transparent bg-transparent"
            />
            <span className="text-[10px] text-slate-400 font-mono uppercase bg-slate-950/80 px-1 border border-slate-800 rounded">{primaryColor}</span>

            {/* Presets requested by user: Rosa Claro & Lilás */}
            <div className="flex items-center gap-1.5 ml-2 border-l border-slate-800 pl-2">
              <button
                type="button"
                onClick={() => setPrimaryColor("#D49BFF")}
                title="Lilás (Principal)"
                className={`w-4 h-4 rounded-full border ${primaryColor.toUpperCase() === '#D49BFF' ? 'border-white scale-110 ring-1 ring-white/55' : 'border-slate-700'} cursor-pointer hover:scale-110 transition-transform`}
                style={{ backgroundColor: "#D49BFF" }}
              />
              <button
                type="button"
                onClick={() => setPrimaryColor("#FFB2E6")}
                title="Rosa Claro"
                className={`w-4 h-4 rounded-full border ${primaryColor.toUpperCase() === '#FFB2E6' ? 'border-white scale-110 ring-1 ring-white/55' : 'border-slate-700'} cursor-pointer hover:scale-110 transition-transform`}
                style={{ backgroundColor: "#FFB2E6" }}
              />
              <button
                type="button"
                onClick={() => setPrimaryColor("#B19FFB")}
                title="Lilás Pastel"
                className={`w-4 h-4 rounded-full border ${primaryColor.toUpperCase() === '#B19FFB' ? 'border-white scale-110 ring-1 ring-white/55' : 'border-slate-700'} cursor-pointer hover:scale-110 transition-transform`}
                style={{ backgroundColor: "#B19FFB" }}
              />
              <button
                type="button"
                onClick={() => setPrimaryColor("#FFA3D7")}
                title="Rosa Doce"
                className={`w-4 h-4 rounded-full border ${primaryColor.toUpperCase() === '#FFA3D7' ? 'border-white scale-110 ring-1 ring-white/55' : 'border-slate-700'} cursor-pointer hover:scale-110 transition-transform`}
                style={{ backgroundColor: "#FFA3D7" }}
              />
              <span className="text-[9px] text-slate-500 hidden sm:inline-block font-sans ml-1">Tema GauFlutter</span>
            </div>
          </div>

          {/* Reset App */}
          <button 
            id="reset-db-btn"
            onClick={handleResetApp} 
            title="Redefinir Estado do Simulador"
            className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-slate-400 hover:text-white transition-all duration-150 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main workspace layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        
        {/* LEFT COLUMN: INTERACTIVE MOBILE SIMULATOR */}
        <div className="lg:col-span-5 p-6 flex flex-col items-center justify-center bg-slate-900/20 border-r border-slate-900 min-h-[600px] overflow-y-auto">
          <div className="w-full max-w-[340px] relative">
            
            {/* Ambient shadow glow behind phone mockup */}
            <div 
              className="absolute -inset-1.5 rounded-[44px] opacity-20 blur-xl transition-all duration-1000"
              style={{ backgroundColor: primaryColor, ...primaryColorGlow }}
            ></div>
            
            {/* Phone Shell frame */}
            <div className="relative bg-slate-950 border-8 border-slate-800 rounded-[44px] shadow-2xl w-full min-h-[580px] flex flex-col overflow-hidden text-sm">
              
              {/* Speaker & notch */}
              <div className="absolute top-0 inset-x-0 h-6 bg-slate-950 z-40 flex justify-center items-center">
                <div className="w-20 h-3 bg-slate-900 rounded-full"></div>
              </div>

              {/* Mobile Mockup Screen */}
              <div className="flex-1 bg-slate-900 text-slate-100 flex flex-col pt-6 relative" id="mobile-viewport">
                
                {/* Dynamic Status Bar */}
                <div className="h-5 px-5 flex justify-between items-center text-[10px] text-slate-400 font-mono select-none">
                  <span>14:30</span>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }}></span>
                    <span>5G</span>
                    <div className="w-5 h-2.5 border border-slate-600 rounded-sm p-0.5 flex items-center">
                      <div className="h-full w-4/5 bg-slate-400 rounded-2xs"></div>
                    </div>
                  </div>
                </div>

                {/* Simulated Screen Content - Animate transitions between screens */}
                <div className="flex-1 flex flex-col relative overflow-hidden">
                  
                  {/* Global Camera View overlay that works for all screens (Login and Home) */}
                  <AnimatePresence>
                    {isCameraActive && (
                      <motion.div 
                        initial={{ opacity: 0, y: 150 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 150 }}
                        className="absolute inset-0 bg-slate-950 z-50 flex flex-col justify-between p-4"
                        style={{ borderTop: `1px solid ${primaryColor}40` }}
                      >
                        <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                          <div className="flex items-center gap-1.5">
                            <Camera className="w-4 h-4 text-emerald-400" style={{ color: primaryColor }} />
                            <span className="text-xs font-bold text-white">
                              {biometricStatus !== "idle" ? "Verificação de Biometria" : "Captura de Selfie / Identidade"}
                            </span>
                          </div>
                          
                          {/* Close / Cancel Button */}
                          <button 
                            id="close-camera-overlay"
                            onClick={stopCamera}
                            className="p-1 hover:bg-slate-900 rounded-full text-slate-400 hover:text-white transition-all cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Viewport Box */}
                        <div className="flex-1 my-3 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden relative flex flex-col items-center justify-center min-h-[180px]">
                          {isCameraSimulated ? (
                            // Simulated Camera Mode (if permission dismissed/denied)
                            <div className="absolute inset-0 flex flex-col justify-between p-4 bg-slate-950 text-center">
                              <span className="text-[10px] font-mono tracking-widest text-amber-500 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full self-center">
                                ⚠️ Câmera Virtual Ativa
                              </span>
                              
                              {/* Scanning guide or avatar choice selector */}
                              <div className="flex-1 flex flex-col justify-center items-center py-2">
                                {biometricStatus === "scanning" ? (
                                  <div className="relative">
                                    <div className="w-24 h-24 rounded-full border-4 border-dashed border-emerald-400 animate-spin flex items-center justify-center">
                                      <Fingerprint className="w-10 h-10 text-emerald-400 animate-pulse" />
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/10 to-transparent animate-pulse rounded-full"></div>
                                    <span className="mt-3 block text-[10px] font-mono text-emerald-400 font-bold">Verificando FaceMatch...</span>
                                  </div>
                                ) : biometricStatus === "success" ? (
                                  <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-400">
                                      <Check className="w-8 h-8 animate-pulse" />
                                    </div>
                                    <span className="mt-2 text-xs font-bold text-emerald-400">Sucesso!</span>
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    <div className="w-20 h-20 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto relative overflow-hidden animate-pulse">
                                      {/* Stylish gradient placeholder representing a face */}
                                      <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-teal-500/30"></div>
                                      <User className="w-10 h-10 text-slate-400 relative z-10" />
                                      {/* Face contour lines overlay */}
                                      <div className="absolute inset-2 border border-slate-700/50 border-dashed rounded-full animate-pulse"></div>
                                    </div>
                                    <div className="text-center max-w-[200px] mx-auto">
                                      <p className="text-xs font-bold text-slate-300">Modo de Simulação Ativo</p>
                                      <p className="text-[9px] text-slate-500 mt-0.5">Permissão da Câmera indisponível ou recusada. Use o modo simulado para preencher o perfil.</p>
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="text-[9px] text-slate-400 italic">
                                {biometricStatus !== "idle" ? "Aprovando acesso biométrico integrado..." : "A foto gerará um avatar modernizado com as cores do banco."}
                              </div>
                            </div>
                          ) : (
                            // Real Interactive Web Camera Mode
                            <div className="absolute inset-0 flex flex-col justify-center items-center bg-black">
                              <video 
                                ref={videoRef} 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover scale-x-[-1]"
                              />
                              {biometricStatus === "scanning" && (
                                <div className="absolute inset-0 flex flex-col justify-center items-center bg-black/40">
                                  <div className="w-24 h-24 rounded-full border-4 border-dashed border-emerald-400 animate-spin flex items-center justify-center">
                                    <Fingerprint className="w-10 h-10 text-emerald-400 animate-pulse" />
                                  </div>
                                  <span className="mt-2 text-[10px] font-mono text-emerald-400 bg-slate-950/80 px-2 py-0.5 rounded">Rastreando Rosto...</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Canvas for rendering captures */}
                          <canvas ref={canvasRef} className="hidden" />
                        </div>

                        {/* Capture Action Controls inside camera panel */}
                        <div className="space-y-1.5 shadow-md">
                          {biometricStatus === "idle" && (
                            <button 
                              id="capture-photo-trigger"
                              onClick={isCameraSimulated ? captureSimulatedSelfie : triggerManuelCapture}
                              className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Camera className="w-4 h-4" />
                              <span>{isCameraSimulated ? "Simular & Salvar Foto" : "Tirar Foto Real"}</span>
                            </button>
                          )}
                          
                          {isCameraSimulated && biometricStatus === "idle" && (
                            <div className="text-[9px] text-slate-400 text-center">
                              Dispositivo virtual integrado do AI Studio.
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* SCREEN 1: LOGIN */}
                  {currentScreen === "login" && (
                    <motion.div 
                      initial={{ opacity: 0, x: -60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col px-5 py-6 justify-between animate-fade-in"
                      id="screen-login"
                    >
                      <div className="flex flex-col items-center pt-4">
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3" style={{ backgroundColor: `${primaryColor}15`, border: `1px solid ${primaryColor}40` }}>
                          <Wallet className="w-7 h-7" style={{ color: primaryColor }} />
                        </div>
                        <h2 className="text-xl font-extrabold tracking-wide text-white font-sans text-center">
                          {bankName.toUpperCase()}
                        </h2>
                        <p className="text-xs text-slate-400 text-center font-serif mt-1">Conexão Digital Segura</p>
                      </div>

                      <form onSubmit={handleLoginSubmit} className="space-y-4 flex-1 flex flex-col justify-center py-4">
                        {loginError && (
                          <div className="bg-red-950/50 border border-red-500/30 rounded p-2 text-[10px] text-red-300 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 flex-none" />
                            <span>{loginError}</span>
                          </div>
                        )}

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Conta Digital</label>
                          <div className="relative">
                            <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                            <input 
                              id="mobile-login-acc"
                              type="text" 
                              value={loginAccount}
                              onChange={(e) => setLoginAccount(e.target.value)}
                              placeholder="38495-2"
                              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs focus:outline-none focus:border-slate-500 text-white"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Senha Eletrônica</label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                            <input 
                              id="mobile-login-pwd"
                              type="password" 
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              placeholder="••••••"
                              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs focus:outline-none focus:border-slate-500 text-white"
                            />
                          </div>
                        </div>

                        <button 
                          id="mobile-login-submit"
                          type="submit" 
                          className="w-full py-2.5 mt-2 rounded-lg font-bold text-xs flex justify-center items-center gap-1 transition-all cursor-pointer text-slate-950 font-mono tracking-wider"
                          style={{ backgroundColor: primaryColor }}
                        >
                          Entrar na Conta
                        </button>
                      </form>

                      {/* Quick access biometrics simulator button */}
                      <div className="pt-2 border-t border-slate-800/60">
                        <button 
                          id="mobile-bio-btn"
                          type="button"
                          onClick={() => startCamera(true)}
                          className="w-full py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center gap-1.5 text-xs text-white font-medium transition-all pointer-events-auto cursor-pointer"
                        >
                          <Fingerprint className="w-4 h-4" style={{ color: primaryColor }} />
                          <span>Acesso via Biometria</span>
                        </button>
                      </div>

                      <div className="text-[9px] text-slate-500 text-center select-none font-mono mt-4">
                        Banco de Dados SQLite: bytebank_bank.db
                      </div>
                    </motion.div>
                  )}

                  {/* SCREEN 2: PRINCIPAL (HOME) */}
                  {currentScreen === "home" && (
                    <motion.div 
                      initial={{ opacity: 0, x: 60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col px-4 py-4 justify-between"
                      id="screen-home"
                    >
                      {/* Dashboard Header inside phone */}
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full border border-slate-700 bg-slate-950 overflow-hidden flex items-center justify-center">
                            {capturedImage ? (
                              <img src={capturedImage} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-slate-800 flex items-center justify-center text-xs font-bold text-teal-400">
                                DR
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400">Olá, Cliente</p>
                            <h3 className="font-bold text-xs text-white truncate max-w-[120px]">{simulatedUserName}</h3>
                          </div>
                        </div>
                        <button 
                          id="mobile-logout-btn"
                          onClick={() => {
                            setCurrentScreen("login");
                            addDbLog("🚪 [Named Route] Navigator.pushReplacementNamed(context, '/') para deslogar");
                          }}
                          className="p-1 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-all cursor-pointer"
                          title="Sair"
                        >
                          <LogOut className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Balance area */}
                      <div className="my-3 px-3 py-4 bg-slate-950/80 rounded-xl border border-slate-800/80">
                        <div className="flex justify-between items-center text-slate-400 text-[10px] uppercase font-mono">
                          <span>Saldo Consolidado</span>
                          <button 
                            id="toggle-balance-btn"
                            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
                            className="p-0.5 text-slate-500 hover:text-white transition-all cursor-pointer"
                          >
                            {isBalanceVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <div className="mt-1 font-sans font-extrabold text-xl tracking-tight text-white flex items-center gap-1">
                          {isBalanceVisible ? (
                            <span style={{ color: primaryColor }}>
                              R$ {getBalance().toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          ) : (
                            <span className="tracking-widest">••••••</span>
                          )}
                        </div>
                        <p className="text-[9px] text-slate-500 font-mono mt-1 select-none">Conta: {simulatedAccount}</p>
                      </div>

                      {/* Features quick action Grid */}
                      <div className="my-2 space-y-1 bg-slate-900 border border-slate-800/60 p-2 rounded-xl">
                        <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest px-1 block mb-1">Ações Rápidas</label>
                        <div className="grid grid-cols-3 gap-2">
                          
                          {/* Option 1: Cotacao API */}
                          <button 
                            id="nav-cotacao-btn"
                            onClick={() => {
                              setCurrentScreen("cotacao");
                              addDbLog("⚡ [Named Route] Navigator.pushNamed(context, '/cotacao')");
                            }}
                            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800/80 rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer"
                          >
                            <TrendingUp className="w-4 h-4" style={{ color: primaryColor }} />
                            <span className="text-[9px] font-medium text-slate-300">Cotações</span>
                          </button>

                          {/* Option 2: Transfer named route with argument passes */}
                          <button 
                            id="nav-transfer-btn"
                            onClick={() => {
                              setTransferError("");
                              setIsTransferSuccessful(false);
                              setCurrentScreen("transferencia");
                              addDbLog(`⚡ [Named Route] Navigator.pushNamed(context, '/transferencia', arguments: { 'balance': ${getBalance()} })`);
                            }}
                            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800/80 rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer"
                          >
                            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                            <span className="text-[9px] font-medium text-slate-300">PIX</span>
                          </button>

                          {/* Option 3: Camera photo profile plugin emulation */}
                          <button 
                            id="nav-camera-btn"
                            onClick={() => {
                              startCamera(false);
                              addDbLog("📷 [Câmera] Iniciou câmera nativa no simulador.");
                            }}
                            className="p-2.5 bg-slate-950 hover:bg-slate-100/10 border border-slate-800/80 rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer"
                          >
                            <Camera className="w-4 h-4 text-cyan-400" />
                            <span className="text-[9px] font-medium text-slate-300">Selfie ID</span>
                          </button>

                        </div>
                      </div>

                      {/* Transaction activities */}
                      <div className="flex-1 flex flex-col mt-2 min-h-0 bg-slate-950/40 p-2 rounded-xl border border-slate-900">
                        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest px-1 block mb-1">Últimas Transações</span>
                        
                        <div className="flex-1 overflow-y-auto space-y-1.5 max-h-[140px] pr-1">
                          {transactions.length === 0 ? (
                            <div className="text-center text-slate-500 py-4 text-xs font-serif italic">Nenhum registro no SQLite.</div>
                          ) : (
                            transactions.map((tx) => (
                              <div key={tx.id} className="p-1.5 bg-slate-950/80 border border-slate-900/60 rounded-md flex justify-between items-center text-xs">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <div className={`p-1.5 rounded-full flex-none ${tx.type === "IN" ? "bg-emerald-950/40 border border-emerald-500/20" : "bg-red-950/40 border border-red-500/20"}`}>
                                    {tx.type === "IN" ? (
                                      <ArrowDownLeft className="w-3 h-3 text-emerald-400" />
                                    ) : (
                                      <ArrowUpRight className="w-3 h-3 text-red-400" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-bold text-slate-200 truncate">{tx.title}</p>
                                    <p className="text-[9px] text-slate-500 truncate max-w-[130px]">{tx.description}</p>
                                  </div>
                                </div>
                                <span className={`font-bold tracking-tight text-[10px] ${tx.type === "IN" ? "text-emerald-400" : "text-red-400"}`}>
                                  {tx.type === "IN" ? "+" : "-"} R$ {tx.amount.toFixed(2)}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* SCREEN 3: COTAÇÃO */}
                  {currentScreen === "cotacao" && (
                    <motion.div 
                      initial={{ opacity: 0, x: 60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col px-4 py-4 justify-between"
                      id="screen-cotacao"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <button 
                          id="cotacao-back-btn"
                          onClick={() => {
                            setCurrentScreen("home");
                            addDbLog("🔙 [Named Route] Navigator.pop(context)");
                          }}
                          className="p-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded transition-all cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5 text-white" />
                        </button>
                        <h4 className="font-bold text-xs text-white">Mercado e Câmbio</h4>
                      </div>

                      {/* Display exchange list fetched via live connection */}
                      <div className="space-y-1.5 bg-slate-950 p-2.5 rounded-xl border border-slate-900">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-400">Valores de Hoje (BRL)</span>
                          <button 
                            id="refresh-rates-btn"
                            onClick={fetchRates} 
                            disabled={isRatesLoading}
                            className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 text-[9px] font-semibold cursor-pointer"
                          >
                            <RefreshCw className={`w-2.5 h-2.5 ${isRatesLoading ? "animate-spin" : ""}`} />
                            Atualizar
                          </button>
                        </div>
                        
                        {isRatesLoading ? (
                          <div className="py-6 text-center text-slate-500 text-xs font-mono">
                            <span className="animate-pulse">Conectando à AwesomeAPI...</span>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex justify-between items-center p-2 bg-slate-900 rounded border border-slate-900 text-xs">
                              <span className="text-slate-300 font-medium font-mono">🇺🇸 Dólar Americano</span>
                              <span className="font-bold text-emerald-400">R$ {exchangeRates.USD.bid}</span>
                            </div>
                            <div className="flex justify-between items-center p-2 bg-slate-900 rounded border border-slate-900 text-xs">
                              <span className="text-slate-300 font-medium font-mono">🇪🇺 Euro Oficial</span>
                              <span className="font-bold text-blue-400">R$ {exchangeRates.EUR.bid}</span>
                            </div>
                            <div className="flex justify-between items-center p-2 bg-slate-900 rounded border border-slate-900 text-xs">
                              <span className="text-slate-300 font-medium font-mono">🪙 Bitcoin (1 BTC)</span>
                              <span className="font-bold text-orange-400">R$ {parseFloat(exchangeRates.BTC.bid).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
                            </div>
                          </div>
                        )}
                        {ratesError && <p className="text-[8px] text-red-400 font-mono text-center mt-1">{ratesError}</p>}
                        {ratesFetchedTime && <p className="text-[8px] text-slate-500 font-mono text-center mt-1">Conexão segura às {ratesFetchedTime}</p>}
                      </div>

                      {/* In-app currency calculator */}
                      <div className="mt-3 bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-2 flex-1 flex flex-col justify-center">
                        <label className="text-[9px] font-mono uppercase tracking-wider text-slate-400 block">Conversor Integrado</label>
                        <div className="flex gap-1.5">
                          <input 
                            id="convert-num-input"
                            type="number" 
                            value={convertNum}
                            onChange={(e) => setConvertNum(e.target.value)}
                            className="bg-slate-950 text-white rounded border border-slate-800 text-xs px-2.5 py-1.5 w-full focus:outline-none focus:border-slate-500"
                          />
                          <select 
                            id="convert-coin-select"
                            value={convertCoin}
                            onChange={(e) => setConvertCoin(e.target.value as any)}
                            className="bg-slate-950 text-slate-200 rounded border border-slate-800 text-xs px-2.5 py-1.5"
                          >
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="BTC">BTC</option>
                          </select>
                        </div>

                        <div className="p-2 bg-slate-950 rounded border border-slate-800 text-center">
                          <span className="text-[9px] text-slate-500 block uppercase tracking-wide">Valor em Real</span>
                          <span className="text-sm font-extrabold text-white">{getSimulatedConvertedRes()}</span>
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* SCREEN 4: TRANSFERÊNCIA */}
                  {currentScreen === "transferencia" && (
                    <motion.div 
                      key="screen-transfer-root"
                      initial={{ opacity: 0, x: 60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col px-4 py-4 justify-between"
                      id="screen-transferENCIA"
                    >
                      {/* Check if successful transaction receipt has been generated */}
                      {isTransferSuccessful ? (
                        <div className="flex-1 flex flex-col justify-center py-4 px-2 space-y-4 text-center">
                          <div className="flex justify-center">
                            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center animate-bounce">
                              <Check className="w-9 h-9 text-emerald-400" />
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-bold text-white">PIX Concluído!</h4>
                            <p className="text-[10px] text-slate-400 mt-1">Sua transferência foi registrada com sucesso.</p>
                          </div>

                          <div className="p-3 bg-slate-950 rounded-lg text-left border border-slate-800 space-y-1 select-all font-mono text-[9px] text-slate-300">
                            <div className="flex justify-between border-b border-slate-900 pb-1">
                              <span className="text-slate-500">Banco:</span>
                              <span className="text-slate-200">{bankName}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-900 pb-1 pt-1">
                              <span className="text-slate-500">Valor enviado:</span>
                              <span className="text-emerald-400 text-xs font-bold">R$ {parseFloat(transferVal).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-900 pb-1 pt-1">
                              <span className="text-slate-500">Para Conta:</span>
                              <span className="text-slate-200">{transferDest}</span>
                            </div>
                            <div className="flex justify-between pt-1">
                              <span className="text-slate-500">Log Protocolo:</span>
                              <span className="text-slate-400">TX-{transferReceipt?.id}</span>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button 
                              id="share-receipt-btn"
                              onClick={handleShareReceipt}
                              className="flex-1 py-1.5 bg-slate-150 hover:bg-slate-200 text-slate-900 font-bold text-xs rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              Compartilhar
                            </button>
                            <button 
                              id="success-back-btn"
                              onClick={() => {
                                setIsTransferSuccessful(false);
                                setTransferDest("");
                                setTransferVal("");
                                setTransferDesc("");
                                setCurrentScreen("home");
                              }}
                              className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-750 text-white font-medium text-xs rounded-lg border border-slate-700 cursor-pointer"
                            >
                              Voltar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="flex items-center gap-2 mb-2">
                            <button 
                              id="transfer-back-btn"
                              onClick={() => {
                                setCurrentScreen("home");
                                addDbLog("🔙 [Named Route] Navigator.pop(context)");
                              }}
                              className="p-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded transition-all cursor-pointer"
                            >
                              <ArrowLeft className="w-3.5 h-3.5 text-white" />
                            </button>
                            <h4 className="font-bold text-xs text-white">Enviar PIX</h4>
                          </div>

                          <form onSubmit={handleTransferSubmit} className="space-y-3 flex-1 flex flex-col justify-center">
                            {transferError && (
                              <div className="bg-red-950/50 border border-red-500/30 rounded p-1.5 text-[10px] text-red-300 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 flex-none" />
                                <span>{transferError}</span>
                              </div>
                            )}

                            <div className="space-y-0.5">
                              <label className="text-[9px] font-mono uppercase text-slate-400">Conta Destinatário</label>
                              <input 
                                id="transfer-dest-input"
                                type="text" 
                                value={transferDest}
                                onChange={(e) => setTransferDest(e.target.value)}
                                placeholder="ex: 29481-9"
                                className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs focus:outline-none focus:border-slate-500 text-white"
                              />
                            </div>

                            <div className="space-y-0.5">
                              <label className="text-[9px] font-mono uppercase text-slate-400">Valor (R$)</label>
                              <input 
                                id="transfer-val-input"
                                type="number" 
                                value={transferVal}
                                onChange={(e) => setTransferVal(e.target.value)}
                                placeholder="0,00"
                                className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs focus:outline-none focus:border-slate-500 text-white"
                              />
                            </div>

                            <div className="space-y-0.5">
                              <label className="text-[9px] font-mono uppercase text-slate-400">Mensagem (Opcional)</label>
                              <input 
                                id="transfer-desc-input"
                                type="text" 
                                value={transferDesc}
                                onChange={(e) => setTransferDesc(e.target.value)}
                                placeholder="Presente, Jantar, etc."
                                className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs focus:outline-none focus:border-slate-500 text-white"
                              />
                            </div>

                            <button 
                              id="transfer-confirm-btn"
                              type="submit"
                              className="w-full py-2 rounded-md font-bold text-xs mt-2 text-slate-950 active:scale-98 transition-all cursor-pointer"
                              style={{ backgroundColor: primaryColor }}
                            >
                              Transferir com PIX
                            </button>
                          </form>
                        </div>
                      )}
                    </motion.div>
                  )}

                </div>

                {/* Simulated Android Navigation Bar */}
                <div className="h-8 bg-slate-950 flex justify-around items-center text-slate-500 pb-1 select-none">
                  <button 
                    id="simulated-nav-back"
                    onClick={() => {
                      if (currentScreen !== "login") {
                        if (currentScreen === "home") setCurrentScreen("login");
                        else setCurrentScreen("home");
                        addDbLog("🔙 [Named Route] Voltar acionado via botão nativo Android.");
                      }
                    }}
                    className="p-1 hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button 
                    id="simulated-nav-home"
                    onClick={() => {
                      if (currentScreen !== "login") {
                        setCurrentScreen("home");
                        addDbLog("🏠 [Named Route] Home acionado via botão nativo Android.");
                      }
                    }}
                    className="w-3.5 h-3.5 border-2 border-slate-500 rounded-sm hover:border-white transition-all cursor-pointer"
                  ></button>
                  <button className="w-3.5 h-3.5 rounded-full border-2 border-slate-500 hover:border-white transition-all"></button>
                </div>

              </div>

            </div>
          </div>

          <div className="mt-4 flex max-w-[340px] items-center gap-2 text-[10px] text-slate-400 bg-slate-900/60 p-3 rounded-lg border border-slate-800 font-mono">
            <Info className="w-4 h-4 text-emerald-400 flex-none" />
            <span>Este simulador móvel é interativo e gera comandos reais no painel do SQLite à direita em tempo real!</span>
          </div>
        </div>

        {/* RIGHT COLUMN: DEVELOPER DASHSPACE ( tabs on code, db, compile, guides ) */}
        <div className="lg:col-span-7 flex flex-col overflow-hidden bg-slate-950">
          
          {/* Tabs header */}
          <div className="border-b border-slate-900 bg-slate-950 px-4 pt-4 flex gap-1">
            <button
              id="tab-code-btn"
              onClick={() => setActiveTab("code")}
              className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 cursor-pointer border-b-2 ${
                activeTab === "code" 
                  ? "bg-slate-900 text-white border-emerald-500" 
                  : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/30"
              }`}
            >
              <Code2 className="w-4 h-4 text-emerald-400" />
              <span>Código Flutter (Dart)</span>
            </button>
            
            <button
              id="tab-db-btn"
              onClick={() => setActiveTab("database")}
              className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 cursor-pointer border-b-2 ${
                activeTab === "database" 
                  ? "bg-slate-900 text-white border-purple-500" 
                  : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/30"
              }`}
            >
              <Database className="w-4 h-4 text-purple-400" />
              <span>Consola SQLite Local</span>
            </button>

            <button
              id="tab-compiler-btn"
              onClick={() => setActiveTab("compiler")}
              className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 cursor-pointer border-b-2 ${
                activeTab === "compiler" 
                  ? "bg-slate-900 text-white border-orange-500" 
                  : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/30"
              }`}
            >
              <Cpu className="w-4 h-4 text-orange-400" />
              <span>Geração APK Otimizado</span>
            </button>

            <button
              id="tab-guide-btn"
              onClick={() => setActiveTab("guide")}
              className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 cursor-pointer border-b-2 ${
                activeTab === "guide" 
                  ? "bg-slate-900 text-white border-sky-400" 
                  : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/30"
              }`}
            >
              <Layers className="w-4 h-4 text-sky-400" />
              <span>Manual Flutter</span>
            </button>
          </div>

          {/* TAB 1: CODE EXPLORER */}
          {activeTab === "code" && (
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0" id="tab-code-panel">
              
              {/* Flutter Project Tree explorer directory */}
              <div className="w-full md:w-56 border-r border-slate-900 bg-slate-950 p-4 flex flex-col justify-between shrink-0">
                <div className="space-y-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold mb-1">PROJETO E DIRETÓRIOS</span>
                  <div className="space-y-1 overflow-y-auto max-h-[220px] md:max-h-[380px]">
                    
                    {flutterFiles.map((file) => (
                      <button
                        id={`file-tree-${file.name}`}
                        key={file.path}
                        onClick={() => setSelectedFile(file)}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs flex items-center justify-between transition-all cursor-pointer ${
                          selectedFile.path === file.path 
                            ? "bg-slate-900 text-white font-semibold border-l-2 border-emerald-500" 
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                        }`}
                      >
                        <span className="truncate">{file.path}</span>
                        <span className="text-[9px] font-mono opacity-50 uppercase shrink-0">{file.language}</span>
                      </button>
                    ))}

                  </div>
                </div>

                {/* Complete Project Download .ZIP Call to Action */}
                <div className="pt-4 border-t border-slate-900/65 mt-4 shrink-0">
                  <button
                    id="download-full-project-zip"
                    onClick={downloadZipProject}
                    className="w-full py-2 px-3 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition duration-200 cursor-pointer text-center group shadow-md shadow-violet-900/20 font-mono tracking-wide"
                  >
                    <Download className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                    <span>Baixar Código .ZIP</span>
                  </button>
                </div>
              </div>

              {/* Syntax Highlight-like editor view with customizer reflection */}
              <div className="flex-1 flex flex-col bg-slate-900/30 min-w-0 font-mono">
                <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-900 flex justify-between items-center text-xs shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="text-white font-bold">{selectedFile.path}</span>
                  </div>
                  
                  {/* Action buttons code copier/downloader */}
                  <div className="flex items-center gap-2">
                    <button
                      id="copy-code-btn"
                      onClick={() => copyToClipboard(selectedFile.content, selectedFile.path)}
                      className="p-1.5 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded transition-all flex items-center gap-1.5 text-[10px] cursor-pointer"
                    >
                      {copiedFile === selectedFile.path ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedFile === selectedFile.path ? "Copiado!" : "Copiar"}</span>
                    </button>
                    <button
                      id="download-code-btn"
                      onClick={() => downloadFile(selectedFile)}
                      className="p-1.5 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded transition-all flex items-center gap-1.5 text-[10px] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar</span>
                    </button>
                  </div>
                </div>

                {/* Code file description */}
                <div className="bg-slate-900/60 p-3 border-b border-slate-900/80 text-[11px] text-slate-300 font-sans flex items-start gap-1.5 leading-relaxed">
                  <Info className="w-4 h-4 text-emerald-400 flex-none mt-0.5" />
                  <span>{selectedFile.description}</span>
                </div>

                {/* Actual code display area */}
                <div className="flex-1 overflow-auto p-4 text-[11px] bg-slate-950 text-slate-300 leading-relaxed font-mono select-text selection:bg-emerald-800 max-h-[400px] md:max-h-none">
                  <pre className="whitespace-pre">{selectedFile.content}</pre>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: ACTIVE SQLite STATE / LOGS */}
          {activeTab === "database" && (
            <div className="flex-1 flex flex-col p-6 space-y-6 overflow-y-auto" id="tab-db-panel">
              
              {/* SQLite table visualization */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-purple-400" />
                    <h3 className="text-sm font-bold text-white">Banco SQLite - Tabela: <code className="text-purple-400">transactions</code></h3>
                  </div>
                  <span className="text-[10px] font-mono bg-purple-950/40 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded">AUTO_INCREMENT ACTIVE</span>
                </div>

                <div className="bg-slate-900/40 rounded-xl border border-slate-900 overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-900 uppercase tracking-wider text-[10px] font-mono">
                      <tr>
                        <th className="px-4 py-3">id (PK)</th>
                        <th className="px-4 py-3">title</th>
                        <th className="px-4 py-3">description</th>
                        <th className="px-4 py-3">amount (RE)</th>
                        <th className="px-4 py-3">type</th>
                        <th className="px-4 py-3">date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 font-mono">
                      {transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-900/30 text-slate-300">
                          <td className="px-4 py-2.5 font-bold text-purple-400">{tx.id.toString().substring(0, 5)}...</td>
                          <td className="px-4 py-2.5 text-slate-200">{tx.title}</td>
                          <td className="px-4 py-2.5 text-slate-400 font-sans">{tx.description}</td>
                          <td className={`px-4 py-2.5 font-bold ${tx.type === "IN" ? "text-emerald-400" : "text-red-400"}`}>
                            R$ {tx.amount.toFixed(2)}
                          </td>
                          <td className="px-4 py-2.5">
                            <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                              tx.type === "IN" ? "bg-emerald-950 text-emerald-400" : "bg-red-950 text-red-400"
                            }`}>{tx.type}</span>
                          </td>
                          <td className="px-4 py-2.5 text-[10px] text-slate-500">{new Date(tx.date).toLocaleDateString("pt-BR")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Real-time Query compiler logs */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Histórico do SQLite & Requisições HTTP</span>
                  <button 
                    id="clear-logs-btn"
                    onClick={() => setDbLogs([])}
                    className="text-[9px] text-slate-500 hover:text-slate-300 font-mono bg-slate-950 px-2 py-1 rounded border border-slate-800 transition"
                  >
                    Limpar
                  </button>
                </div>
                
                <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 font-mono text-[11px] leading-relaxed max-h-[220px] overflow-y-auto text-slate-400">
                  {dbLogs.length === 0 ? (
                    <div className="text-center py-4 text-slate-600 italic">Logs vazios. Inicie ações no simulador para interceptar operações.</div>
                  ) : (
                    dbLogs.map((log, index) => (
                      <div key={index} className={`py-1 border-b border-slate-900/40 last:border-0 ${
                        log.includes("❌") ? "text-red-400" : log.includes("✅") ? "text-emerald-400" : log.includes("⚡") ? "text-amber-400" : ""
                      }`}>
                        {log}
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: APK CONSOLE COMPILER */}
          {activeTab === "compiler" && (
            <div className="flex-1 flex flex-col p-6 space-y-6 overflow-y-auto" id="tab-compiler-panel">
              
              {/* Build Settings Explanatory Card */}
              <div className="bg-slate-900/60 border border-slate-900 rounded-xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-orange-400" />
                    <h3 className="text-white font-bold text-sm">Estruturação de APK Otimizada</h3>
                  </div>
                  
                  {/* Immediate Download Shortcuts Grid */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      id="quick-zip-download"
                      onClick={downloadZipProject}
                      className="px-3 py-1.5 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 text-violet-300 hover:text-white font-medium rounded-lg text-[10px] flex items-center gap-1.5 transition-all cursor-pointer font-mono"
                      title="Baixar todo o projeto em ZIP"
                    >
                      <Download className="w-3 h-3" />
                      <span>Projeto .ZIP</span>
                    </button>
                    <button
                      id="quick-apk-download"
                      onClick={downloadSimulatedApk}
                      className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 hover:text-white font-medium rounded-lg text-[10px] flex items-center gap-1.5 transition-all cursor-pointer font-mono"
                      title="Baixar o arquivo APK simulado"
                    >
                      <Download className="w-3 h-3" />
                      <span>APK Direto</span>
                    </button>
                  </div>
                </div>
                <p className="text-slate-300 text-xs font-sans leading-relaxed">
                  Para gerar o APK de produção mais seguro e menor possível, configuramos regras de ofuscação de classe via <strong>ProGuard/R8</strong> no Android e aplicamos o empacotamento com suporte em multi-ABI. O código abaixo ofuscará as classes nativas do SQFLite, Share e Câmera.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                    <span className="text-orange-400 font-mono font-bold block mb-1">Flutter AOT Build Type:</span>
                    <span className="text-slate-400">Release compilation para performance em CPU de 64 bits.</span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                    <span className="text-emerald-400 font-mono font-bold block mb-1">Code Obfuscation:</span>
                    <span className="text-slate-400">--obfuscate embaralha strings de conexões com APIs.</span>
                  </div>
                </div>
              </div>

              {/* Launcher/Compiling action simulator */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Terminal AOT Compilador</span>
                  
                  <button
                    id="compile-apk-btn"
                    onClick={startCompileApkSimulation}
                    disabled={isCompiling}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-2 transition duration-200 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{isCompiling ? "Compilando..." : "Compilar APK Otimizado"}</span>
                  </button>
                </div>

                {isCompiling && (
                  <div className="bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
                    <div 
                      className="bg-orange-500 h-full transition-all duration-300"
                      style={{ width: `${compileProgress}%` }}
                    ></div>
                  </div>
                )}

                {/* Simulated command console */}
                <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 font-mono text-[10px] leading-relaxed text-slate-400 h-[220px] overflow-y-auto">
                  {compileLogs.length === 0 ? (
                    <div className="text-slate-600 italic">Terminal ocioso. Toque em "Compilar APK Otimizado" para acionar o compilador Dart de releases.</div>
                  ) : (
                    compileLogs.map((log, i) => (
                      <div key={i} className={`py-1 outline-none ${
                        log.startsWith("$") ? "text-orange-400 font-bold border-t border-slate-900 pt-2 first:border-0 first:pt-0" : 
                        log.startsWith("✓") ? "text-emerald-400" : 
                        log.startsWith("🔔") ? "text-slate-200 bg-slate-900/60 p-2.5 border border-slate-800 rounded-lg mt-2 font-semibold" : ""
                      }`}>
                        {log}
                      </div>
                    ))
                  )}
                </div>

                {compiledApkInfo && (
                  <div className="bg-slate-900/40 border border-emerald-500/30 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs animate-fade-in">
                    <div>
                      <span className="text-xs uppercase text-emerald-400 font-mono font-bold tracking-wider block mb-1">🚀 APK Otimizado de Release Gerado!</span>
                      <p className="text-slate-300">Pronto para distribuição offline ou Play Store.</p>
                      <span className="text-[10px] font-mono block text-slate-500 mt-2">SHA256: {compiledApkInfo.sha256}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0 font-mono">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block">Tamanho:</span>
                        <span className="text-emerald-400 font-bold">{compiledApkInfo.size}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block">Duração:</span>
                        <span className="text-white font-bold">{compiledApkInfo.duration}</span>
                      </div>
                      
                      {/* Bouncing call-to-action APK download button */}
                      <button
                        id="download-apk-compiled-btn"
                        onClick={downloadSimulatedApk}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-all duration-200 cursor-pointer shadow-md shadow-emerald-500/20"
                        title="Baixar APK de Release Otimizado"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar APK</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 4: MANUAL FLUTTER INSTALLATION */}
          {activeTab === "guide" && (
            <div className="flex-1 p-6 space-y-6 overflow-y-auto font-sans" id="tab-guide-panel">
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-sky-400" />
                  Como usar este código em seu computador
                </h3>
                
                <p className="text-xs text-slate-300 leading-relaxed">
                  Para testar este Banco Digital nativamente em seu Smartphone Android ou iOS, siga os passos abaixo para configurar o Flutter no seu computador pessoal.
                </p>

                <div className="space-y-4 pt-2">
                  
                  {/* Step 1 */}
                  <div className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 text-sky-400 flex items-center justify-center font-mono text-xs font-bold flex-none">
                      1
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Instalação do Flutter</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Faça o download do Flutter SDK contendo o compilador Dart de acordo com o seu sistema operacional em <a href="https://flutter.dev/docs/get-started" target="_blank" rel="noopener noreferrer" className="text-sky-450 hover:underline">flutter.dev</a>.
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 text-sky-400 flex items-center justify-center font-mono text-xs font-bold flex-none">
                      2
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Criar o Projeto Localmente</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Abra o seu terminal de preferência e execute o comando:
                      </p>
                      <pre className="bg-slate-950 p-2.5 rounded border border-slate-900 font-mono text-[10px] text-slate-300 mt-1.5 select-all">
                        flutter create --org com.bancodigital {bankName.toLowerCase().replace(/\s+/g, '_')}_app
                      </pre>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 text-sky-400 flex items-center justify-center font-mono text-xs font-bold flex-none">
                      3
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Replicar os Arquivos Gerados</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Substitua os arquivos nativos no diretório de seu projeto pelos códigos gerados na aba <strong>Código Flutter (Dart)</strong>. Você pode copiar individualmente ou baixar no formato original clicando em Baixar.
                      </p>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 text-sky-400 flex items-center justify-center font-mono text-xs font-bold flex-none">
                      4
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Rodar e Testar os Plugins Móveis</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Conecte seu celular com o modo de depuração USB ativo ou use um emulador e execute o atalho abaixo:
                      </p>
                      <pre className="bg-slate-950 p-2.5 rounded border border-slate-900 font-mono text-[10px] text-slate-300 mt-1.5 select-all">
                        {`flutter pub get\nflutter run`}
                      </pre>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Database state footer dashboard */}
      <footer className="border-t border-slate-900 bg-slate-950 px-6 py-3 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 font-mono select-none">
        <span>Google AI Studio Build &bull; Bancos e Integrações Flutter de Alta Performance</span>
        <span className="flex items-center gap-1">
          <Database className="w-3.5 h-3.5 text-purple-400" />
          <span>SQLite SQLiteOpenHelper Ativo</span>
        </span>
      </footer>

      {/* Background canvas element for image capture fallbacks */}
      <canvas ref={canvasRef} className="hidden" />

    </div>
  );
}
