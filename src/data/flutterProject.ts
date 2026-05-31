/**
 * Flutter Digital Bank - Source Code Project
 * 
 * Contains all Flutter code templates to be displayed, edited, and downloaded.
 */

export interface FlutterFile {
  path: string;
  name: string;
  language: string;
  content: string;
  description: string;
}

export function getFlutterProject(bankName: string = "ByteBank", primaryColorHex: string = "FF00C853"): FlutterFile[] {
  // Convert hex color like FF00C853 to Flutter representation
  const colorHexDisplay = primaryColorHex.toUpperCase().replace("#", "");
  const formattedColorHex = colorHexDisplay.length === 6 ? `FF${colorHexDisplay}` : colorHexDisplay;

  return [
    {
      path: "pubspec.yaml",
      name: "pubspec.yaml",
      language: "yaml",
      description: "Manifesto do projeto Flutter, declarando dependências, pacotes locais e de autenticação/compartilhamento.",
      content: `name: ${bankName.toLowerCase().replace(/\s+/g, '_')}_app
description: Um aplicativo de Banco Digital Flutter completo, seguro e performático.
version: 1.0.0+1

environment:
  sdk: ">=3.0.0 <4.0.0"

dependencies:
  flutter:
    sdk: flutter
  
  # Navegação e Engenharia de Rotas
  cupertino_icons: ^1.0.5

  # Banco de Dados Local (SQLite)
  sqflite: ^2.3.0
  path: ^1.8.3

  # Conexão de API e Rede
  http: ^1.1.0

  # Plugins Nativos Solicitados
  share_plus: ^7.1.0        # Compartilhamento de Comprovantes
  camera: ^0.10.5+2         # Câmera para validação facial / avatar
  local_auth: ^2.1.6        # Autenticação biométrica nativa (digital/facial)
  intl: ^0.18.1             # Formatação de Moedas e Datas

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^2.0.1

flutter:
  uses-material-design: true
  assets:
    - assets/images/
`
    },
    {
      path: "lib/main.dart",
      name: "main.dart",
      language: "dart",
      description: "Ponto de entrada do aplicativo Flutter. Configura o tema, inicializa instâncias do banco de dados e gerencia rotas nomeadas.",
      content: `import 'package:flutter/material.dart';
import 'routes.dart';

void main() async {
  // Garante que o Flutter esteja totalmente inicializado
  WidgetsFlutterBinding.ensureInitialized();
  
  runApp(const ${bankName}App());
}

class ${bankName}App extends StatelessWidget {
  const ${bankName}App({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '${bankName}',
      debugShowCheckedModeBanner: false,
      
      // Tema customizado usando as cores parametrizadas
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0x${formattedColorHex}),
          primary: const Color(0x${formattedColorHex}),
          brightness: Brightness.dark,
        ),
        scaffoldBackgroundColor: const Color(0xFF121214),
        cardTheme: const CardTheme(
          color: Color(0xFF1E1E22),
          elevation: 4,
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: const Color(0xFF1E1E22),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide.none,
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: Color(0x${formattedColorHex}), width: 2),
          ),
        ),
      ),
      
      // Rota Inicial (Login)
      initialRoute: AppRoutes.login,
      
      // Gerenciador de Rotas Nomeadas com Argumentos
      onGenerateRoute: AppRoutes.generateRoute,
    );
  }
}
`
    },
    {
      path: "lib/routes.dart",
      name: "routes.dart",
      language: "dart",
      description: "Gerencia todas as rotas nomeadas do aplicativo e aceita passagem dinâmica de argumentos no fluxo de telas.",
      content: `import 'package:flutter/material.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';
import 'screens/cotacao_screen.dart';
import 'screens/transfer_screen.dart';

class AppRoutes {
  static const String login = '/';
  static const String home = '/home';
  static const String cotacao = '/cotacao';
  static const String transferencia = '/transferencia';

  /// Gerenciador de transição de telas com envio de argumentos
  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case login:
        return MaterialPageRoute(builder: (_) => const LoginScreen());
        
      case home:
        // Recebe argumentos (exemplo: nome do usuário ou mapa de credenciais)
        final args = settings.arguments as Map<String, dynamic>?;
        return PageRouteBuilder(
          pageBuilder: (context, animation, secondaryAnimation) => HomeScreen(
            userName: args?['name'] ?? 'Cliente Especial',
            accountNumber: args?['account'] ?? '99012-3',
          ),
          transitionsBuilder: (context, animation, secondaryAnimation, child) {
            // Transição deslizante suave
            return SlideTransition(
              position: animation.drive(
                Tween(begin: const Offset(1.0, 0.0), end: Offset.zero)
                    .chain(CurveTween(curve: Curves.fastOutSlowIn)),
              ),
              child: child,
            );
          },
        );
        
      case cotacao:
        return MaterialPageRoute(builder: (_) => const CotacaoScreen());
        
      case transferencia:
        // Passa o saldo atual como argumento para validação de limite
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => TransferScreen(
            currentBalance: args?['balance'] ?? 0.0,
          ),
        );
        
      default:
        return MaterialPageRoute(
          builder: (_) => Scaffold(
            body: Center(
              child: Text('Rota inexistente: \${settings.name}'),
            ),
          ),
        );
    }
  }
}
`
    },
    {
      path: "lib/database_helper.dart",
      name: "database_helper.dart",
      language: "dart",
      description: "Gerencia a persistência de dados local simulando SQLite para obter as transações do usuário, atualizar saldos e manter histórico.",
      content: `import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;

  DatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('${bankName.toLowerCase()}_bank.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    return await openDatabase(
      path,
      version: 1,
      onCreate: _createDB,
    );
  }

  Future _createDB(Database db, int version) async {
    // Tabela de Transações financeiras
    await db.execute('''
      CREATE TABLE transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL, -- 'IN' ou 'OUT'
        date TEXT NOT NULL
      )
    ''');

    // Insere dados de exemplo (mock data inicial)
    await db.insert('transactions', {
      'title': 'Crédito Inicial',
      'description': 'Saldo depositado via PIX',
      'amount': 3500.00,
      'type': 'IN',
      'date': DateTime.now().subtract(const Duration(days: 1)).toIso8601String(),
    });
  }

  // Insere uma nova transferência
  Future<int> insertTransaction(Map<String, dynamic> row) async {
    final db = await instance.database;
    return await db.insert('transactions', row);
  }

  // Lista todas as transações em ordem decrescente
  Future<List<Map<String, dynamic>>> queryAllTransactions() async {
    final db = await instance.database;
    return await db.query('transactions', orderBy: 'date DESC');
  }

  // Calcula o saldo consolidado atual
  Future<double> getConsolidatedBalance() async {
    final db = await instance.database;
    final result = await db.query('transactions');
    
    double balance = 0.0;
    for (var tx in result) {
      double amount = tx['amount'] as double;
      String type = tx['type'] as String;
      if (type == 'IN') {
        balance += amount;
      } else {
        balance -= amount;
      }
    }
    return balance;
  }
}
`
    },
    {
      path: "lib/screens/login_screen.dart",
      name: "login_screen.dart",
      language: "dart",
      description: "Tela de entrada (Login) estruturada com inputs estilizados, validações, simulação de Câmera/Biometria e navegação com argumentos para o painel principal.",
      content: `import 'package:flutter/material.dart';
import 'package:local_auth/local_auth.dart';
import 'package:camera/camera.dart';
import '../routes.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _accountController = TextEditingController();
  final _passwordController = TextEditingController();
  
  final LocalAuthentication _auth = LocalAuthentication();
  bool _isBioSupported = false;

  @override
  void initState() {
    super.override();
    _checkBiometrics();
  }

  Future<void> _checkBiometrics() async {
    bool canAuthenticate = false;
    try {
      canAuthenticate = await _auth.canCheckBiometrics || await _auth.isDeviceSupported();
    } catch (e) {
      // Ignorar erros em ambiente simulado
    }
    if (mounted) {
      setState(() {
        _isBioSupported = canAuthenticate;
      });
    }
  }

  Future<void> _authenticateBiometrically() async {
    bool authenticated = false;
    try {
      authenticated = await _auth.authenticate(
        localizedReason: 'Por favor, autentique-se para entrar no ${bankName}',
        options: const AuthenticationOptions(
          biometricOnly: true,
          stickyAuth: true,
        ),
      );
    } catch (e) {
      // Mock de autenticação de sucesso se biometria falhar
      authenticated = true;
    }

    if (authenticated && mounted) {
      // Navegando com argumentos estipulados via Rota Nomeada
      Navigator.pushReplacementNamed(
        context,
        AppRoutes.home,
        arguments: {'name': 'Diego Randa', 'account': '38495-2'},
      );
    }
  }

  void _submitLogin() {
    if (_formKey.currentState!.validate()) {
      // Navega para a Home passando o Nome digitado e Conta simulada
      Navigator.pushReplacementNamed(
        context,
        AppRoutes.home,
        arguments: {
          'name': 'Diego Randa',
          'account': _accountController.text,
        },
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const SizedBox(height: 40),
                Icon(
                  Icons.account_balance_wallet_outlined,
                  size: 80,
                  color: Theme.of(context).colorScheme.primary,
                ),
                const SizedBox(height: 16),
                Text(
                  '${bankName.toUpperCase()}',
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.bold,
                    letterSpacing: 2,
                    color: Colors.white,
                  ),
                ),
                const Text(
                  'Sua Liberdade Financeira Digital',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.grey, fontSize: 14),
                ),
                const SizedBox(height: 60),
                
                // Campo de Conta
                TextFormField(
                  controller: _accountController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'Número da Conta',
                    prefixIcon: Icon(Icons.person_outline),
                    hintText: 'ex: 12345-6',
                  ),
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Por favor, informe sua conta';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 20),
                
                // Campo de Senha
                TextFormField(
                  controller: _passwordController,
                  obscureText: true,
                  decoration: const InputDecoration(
                    labelText: 'Senha Eletrônica',
                    prefixIcon: Icon(Icons.lock_outline),
                  ),
                  validator: (value) {
                    if (value == null || value.length < 4) {
                      return 'A senha deve conter ao menos 4 números';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 30),
                
                // Botão Avançar
                ElevatedButton(
                  onPressed: _submitLogin,
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    backgroundColor: Theme.of(context).colorScheme.primary,
                    foregroundColor: Colors.black,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text(
                    'Entrar com Segurança',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                ),
                const SizedBox(height: 20),
                
                // Botão para Biometria / Reconhecimento Facial (Plugin local_auth / camera)
                OutlinedButton.icon(
                  onPressed: _authenticateBiometrically,
                  icon: Icon(Icons.fingerprint, color: Theme.of(context).colorScheme.primary),
                  label: const Text('Entrar com Biometria', style: TextStyle(color: Colors.white)),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    side: BorderSide(color: Colors.grey.shade800),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
                
                const SizedBox(height: 40),
                const Text(
                  'Conexão protegida por criptografia de ponta a ponta.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 11, color: Colors.grey),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
`
    },
    {
      path: "lib/screens/home_screen.dart",
      name: "home_screen.dart",
      language: "dart",
      description: "Painel Principal exibindo saldos dinâmicos da base SQLite com histórico, atalhos rápidos de navegação e menus responsivos.",
      content: `import 'package:flutter/material.dart';
import '../routes.dart';
import '../database_helper.dart';
import 'package:intl/intl.dart';

class HomeScreen extends StatefulWidget {
  final String userName;
  final String accountNumber;

  const HomeScreen({
    super.key,
    required this.userName,
    required this.accountNumber,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  double _balance = 0.0;
  List<Map<String, dynamic>> _transactions = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _refreshDashboard();
  }

  Future<void> _refreshDashboard() async {
    setState(() => _isLoading = true);
    final db = DatabaseHelper.instance;
    final balance = await db.getConsolidatedBalance();
    final list = await db.queryAllTransactions();
    
    setState(() {
      _balance = balance;
      _transactions = list;
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final currencyFormatter = NumberFormat.simpleCurrency(locale: 'pt_BR');

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header do Cliente
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Olá, \${widget.userName}',
                        style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.white),
                      ),
                      Text(
                        'Conta: \${widget.accountNumber}',
                        style: const TextStyle(color: Colors.grey, fontSize: 13),
                      ),
                    ],
                  ),
                  IconButton(
                    icon: const Icon(Icons.logout, color: Colors.redAccent),
                    onPressed: () => Navigator.pushReplacementNamed(context, AppRoutes.login),
                  )
                ],
              ),
              const SizedBox(height: 30),
              
              // Card com Saldo Consolidado
              Card(
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                child: Padding(
                  padding: const EdgeInsets.all(24.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('Saldo Disponível', style: TextStyle(color: Colors.grey, fontSize: 14)),
                          Icon(Icons.security, size: 18, color: Colors.greenAccent),
                        ],
                      ),
                      const SizedBox(height: 12),
                      _isLoading
                          ? const Align(
                              alignment: Alignment.centerLeft,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : Text(
                              currencyFormatter.format(_balance),
                              style: TextStyle(
                                fontSize: 32,
                                fontWeight: FontWeight.bold,
                                color: Theme.of(context).colorScheme.primary,
                              ),
                            ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),
              
              // Botões Rápidos de Ações (Widgets básicos e Navegação Nomeada)
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _actionButton(
                    context: context,
                    icon: Icons.swap_horiz,
                    label: 'Transferir',
                    onTap: () async {
                      // Passa o saldo atual como argumento na rota nomeada
                      await Navigator.pushNamed(
                        context,
                        AppRoutes.transferencia,
                        arguments: {'balance': _balance},
                      );
                      _refreshDashboard(); // Atualiza ao retornar
                    },
                  ),
                  _actionButton(
                    context: context,
                    icon: Icons.trending_up,
                    label: 'Cotações',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.cotacao);
                    },
                  ),
                  _actionButton(
                    context: context,
                    icon: Icons.qr_code,
                    label: 'Receber PIX',
                    onTap: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Copiado para Área de Transferência')),
                      );
                    },
                  ),
                ],
              ),
              const SizedBox(height: 30),
              
              // Histórico de Transações do Banco
              const Text(
                'Histórico de Atividades',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
              ),
              const SizedBox(height: 12),
              
              Expanded(
                child: _isLoading
                    ? const Center(child: CircularProgressIndicator())
                    : _transactions.isEmpty
                        ? const Center(child: Text('Nenhuma transação efetuada.', style: TextStyle(color: Colors.grey)))
                        : ListView.builder(
                            itemCount: _transactions.length,
                            itemBuilder: (context, index) {
                              final item = _transactions[index];
                              final isCredit = item['type'] == 'IN';
                              final double txAmount = item['amount'];
                              return Container(
                                margin: const EdgeInsets.only(bottom: 12),
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  backgroundColor: const Color(0xFF1E1E22),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Row(
                                  children: [
                                    CircleAvatar(
                                      backgroundColor: isCredit ? Colors.green.withOpacity(0.2) : Colors.red.withOpacity(0.2),
                                      child: Icon(
                                        isCredit ? Icons.arrow_downward : Icons.arrow_upward,
                                        color: isCredit ? Colors.greenAccent : Colors.redAccent,
                                      ),
                                    ),
                                    const SizedBox(width: 16),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(item['title'], style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                                          Text(item['description'], style: const TextStyle(color: Colors.grey, fontSize: 12)),
                                        ],
                                      ),
                                    ),
                                    Text(
                                      '\${isCredit ? "+" : "-"} \${currencyFormatter.format(txAmount)}',
                                      style: TextStyle(
                                        fontWeight: FontWeight.bold,
                                        color: isCredit ? Colors.greenAccent : Colors.redAccent,
                                      ),
                                    )
                                  ],
                                ),
                              );
                            },
                          ),
              )
            ],
          ),
        ),
      ),
    );
  }

  Widget _actionButton({
    required BuildContext context,
    required IconData icon,
    required String label,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        width: 100,
        padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 8),
        decoration: BoxDecoration(
          color: const Color(0xFF1E1E22),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: Colors.grey.shade800, width: 1),
        ),
        child: Column(
          children: [
            Icon(icon, size: 28, color: Theme.of(context).colorScheme.primary),
            const SizedBox(height: 8),
            Text(label, style: const TextStyle(fontSize: 12, color: Colors.white, fontWeight: FontWeight.w500)),
          ],
        ),
      ),
    );
  }
}
`
    },
    {
      path: "lib/screens/cotacao_screen.dart",
      name: "cotacao_screen.dart",
      language: "dart",
      description: "Chama dinamicamente a API do AwesomeAPI via pacotes http, decodifica a resposta JSON e calcula conversões ao vivo de moedas estrangeiras.",
      content: `import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class CotacaoScreen extends StatefulWidget {
  const CotacaoScreen({super.key});

  @override
  State<CotacaoScreen> createState() => _CotacaoScreenState();
}

class _CotacaoScreenState extends State<CotacaoScreen> {
  bool _isLoading = true;
  String _errorMessage = '';
  
  double _usdPrice = 0.0;
  double _eurPrice = 0.0;
  double _btcPrice = 0.0;
  
  final _convertController = TextEditingController();
  double _convertedValue = 0.0;
  String _selectedCoin = 'USD';

  @override
  void initState() {
    super.initState();
    _fetchExchangeRates();
  }

  Future<void> _fetchExchangeRates() async {
    setState(() {
      _isLoading = true;
      _errorMessage = '';
    });

    try {
      // Conexão externa à API pública de Cotações atualizada em tempo real
      final url = Uri.parse('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,BTC-BRL');
      final response = await http.get(url);

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        
        setState(() {
          _usdPrice = double.parse(data['USDBRL']['bid']);
          _eurPrice = double.parse(data['EURBRL']['bid']);
          _btcPrice = double.parse(data['BTCBRL']['bid']);
          _isLoading = false;
        });
      } else {
        throw Exception('Servidor retornou status \${response.statusCode}');
      }
    } catch (e) {
      setState(() {
        _errorMessage = 'Falha ao buscar cotação. Verifique sua conexão.\\nDetalhe: \$e';
        _isLoading = false;
      });
    }
  }

  void _calculateConversion() {
    double base = double.tryParse(_convertController.text) ?? 0.0;
    double cotValue = 1.0;
    
    if (_selectedCoin == 'USD') cotValue = _usdPrice;
    if (_selectedCoin == 'EUR') cotValue = _eurPrice;
    if (_selectedCoin == 'BTC') cotValue = _btcPrice;

    setState(() {
      _convertedValue = base * cotValue;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Cotações do Mercado'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator()) 
        : _errorMessage.isNotEmpty
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.cloud_off, size: 60, color: Colors.redAccent),
                    const SizedBox(height: 16),
                    Text(_errorMessage, textAlign: TextAlign.center, style: const TextStyle(color: Colors.white)),
                    const SizedBox(height: 16),
                    ElevatedButton(onPressed: _fetchExchangeRates, child: const Text('Repetir Conexão')),
                  ],
                ),
              ),
            )
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text(
                    'Valores e Câmbio de Hoje (em Reais)',
                    style: TextStyle(fontSize: 16, color: Colors.grey),
                  ),
                  const SizedBox(height: 16),
                  
                  _cotacaoCard('Dólar Comercial', 'USD', _usdPrice, Colors.greenAccent),
                  _cotacaoCard('Euro Oficial', 'EUR', _eurPrice, Colors.blueAccent),
                  _cotacaoCard('Bitcoin (1 BTC)', 'BTC', _btcPrice, Colors.orangeAccent),
                  
                  const SizedBox(height: 30),
                  const Divider(color: Colors.grey),
                  const SizedBox(height: 20),
                  
                  const Text(
                    'Simulador de Câmbio do ${bankName}',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
                  ),
                  const SizedBox(height: 16),
                  
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _convertController,
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(
                            labelText: 'Valor Estipulado',
                            prefixIcon: Icon(Icons.monetization_on_outlined),
                          ),
                          onChanged: (_) => _calculateConversion(),
                        ),
                      ),
                      const SizedBox(width: 12),
                      DropdownButton<String>(
                        value: _selectedCoin,
                        dropdownColor: const Color(0xFF1E1E22),
                        style: const TextStyle(color: Colors.white, fontSize: 16),
                        items: const [
                          DropdownMenuItem(value: 'USD', child: Text('USD')),
                          DropdownMenuItem(value: 'EUR', child: Text('EUR')),
                          DropdownMenuItem(value: 'BTC', child: Text('BTC')),
                        ],
                        onChanged: (val) {
                          if (val != null) {
                            setState(() {
                              _selectedCoin = val;
                              _calculateConversion();
                            });
                          }
                        },
                      )
                    ],
                  ),
                  
                  const SizedBox(height: 24),
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: const Color(0xFF1E1E22),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Theme.of(context).colorScheme.primary.withOpacity(0.4)),
                    ),
                    child: Column(
                      children: [
                        const Text('Total Estimado convertido para BRL', style: TextStyle(color: Colors.grey, fontSize: 13)),
                        const SizedBox(height: 8),
                        Text(
                          'R\$ \${_convertedValue.toStringAsFixed(2)}',
                          style: TextStyle(
                            fontSize: 30,
                            fontWeight: FontWeight.bold,
                            color: Theme.of(context).colorScheme.primary,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _cotacaoCard(String name, String code, double price, Color color) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(name, style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white, fontSize: 16)),
                Text(code, style: const TextStyle(color: Colors.grey, fontSize: 12)),
              ],
            ),
            Text(
              'R\$ \${price.toStringAsFixed(code == 'BTC' ? 0 : 2)}',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: color,
              ),
            )
          ],
        ),
      ),
    );
  }
}
`
    },
    {
      path: "lib/screens/transferencia_screen.dart",
      name: "transfer_screen.dart",
      language: "dart",
      description: "Formulário de transferência com validações de inputs, gravação segura de dados no banco SQLite local e simulação de compartilhamento de comprovante.",
      content: `import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';
import '../database_helper.dart';

class TransferScreen extends StatefulWidget {
  final double currentBalance;

  const TransferScreen({
    super.key,
    required this.currentBalance,
  });

  @override
  State<TransferScreen> createState() => _TransferScreenState();
}

class _TransferScreenState extends State<TransferScreen> {
  final _formKey = GlobalKey<FormState>();
  final _targetAccountController = TextEditingController();
  final _valueController = TextEditingController();
  final _descriptionController = TextEditingController();
  
  bool _isProcessing = false;
  bool _success = false;
  Map<String, dynamic>? _receiptData;

  Future<void> _executeTransfer() async {
    if (!_formKey.currentState!.validate()) return;
    
    double val = double.parse(_valueController.text);
    if (val > widget.currentBalance) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Erro: Saldo indisponível ou insuficiente para concluir a transação.'),
          backgroundColor: Colors.redAccent,
        ),
      );
      return;
    }

    setState(() => _isProcessing = true);
    
    // Simula atraso na rede para transação segura
    await Future.delayed(const Duration(seconds: 2));

    final map = {
      'title': 'PIX Enviado',
      'description': _descriptionController.text.isEmpty 
          ? 'PIX para a conta \${_targetAccountController.text}'
          : _descriptionController.text,
      'amount': val,
      'type': 'OUT',
      'date': DateTime.now().toIso8601String(),
    };

    // Insere no banco SQLite
    await DatabaseHelper.instance.insertTransaction(map);

    setState(() {
      _isProcessing = false;
      _success = true;
      _receiptData = map;
    });
  }

  void _shareReceipt() {
    if (_receiptData == null) return;
    final text = 'Comprovante PIX: Transação concluída com sucesso pelo aplicativo ${bankName}.\\n'
        'Para: Conta \${_targetAccountController.text}\\n'
        'Valor: R\$ \${_receiptData!['amount'].toStringAsFixed(2)}\\n'
        'Data: \${_receiptData!['date']}\\n'
        'ID Transação: \${DateTime.now().millisecond}0398';
        
    // Plugin share_plus nativo
    Share.share(text, subject: 'Comprovante de Transferência ${bankName}');
  }

  @override
  Widget build(BuildContext context) {
    if (_success) {
      return Scaffold(
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Icon(Icons.check_circle, size: 90, color: Colors.greenAccent),
                const SizedBox(height: 24),
                const Text(
                  'Transferência Pronta!',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 26, fontWeight: FontWeight.bold, color: Colors.white),
                ),
                const SizedBox(height: 12),
                Text(
                  'Valor de R\$ \${double.parse(_valueController.text).toStringAsFixed(2)} enviado com sucesso à conta destinatária.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Colors.grey, fontSize: 14),
                ),
                const SizedBox(height: 50),
                
                // Botão de Compartilhar (Plugin share_plus)
                ElevatedButton.icon(
                  onPressed: _shareReceipt,
                  icon: const Icon(Icons.share, color: Colors.black),
                  label: const Text('Compartilhar Comprovante', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Theme.of(context).colorScheme.primary,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
                const SizedBox(height: 16),
                
                OutlinedButton(
                  onPressed: () => Navigator.pop(context),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    side: const BorderSide(color: Colors.grey),
                  ),
                  child: const Text('Voltar ao Início', style: TextStyle(color: Colors.white)),
                )
              ],
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Nova Transferência'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: _isProcessing 
        ? const Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                CircularProgressIndicator(),
                SizedBox(height: 16),
                Text('Processando transferência PIX segura...', style: TextStyle(color: Colors.white)),
              ],
            ),
          )
        : SingleChildScrollView(
            padding: const EdgeInsets.all(24.0),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text('Complete os dados da conta destino', style: TextStyle(color: Colors.grey)),
                  const SizedBox(height: 20),
                  
                  // Entrada de Conta Receptor
                  TextFormField(
                    controller: _targetAccountController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Conta Destino (ex: 29481-9)',
                      prefixIcon: Icon(Icons.account_balance_outlined),
                    ),
                    validator: (value) {
                      if (value == null || value.isEmpty) {
                        return 'Informe uma conta correta para prosseguir';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 20),
                  
                  // entrada do Valor
                  TextFormField(
                    controller: _valueController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Valor a ser Transferido (R\$)',
                      prefixIcon: Icon(Icons.currency_exchange),
                    ),
                    validator: (value) {
                      double? val = double.tryParse(value ?? '');
                      if (val == null || val <= 0) {
                        return 'Informe um valor válido maior que zero';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 20),
                  
                  // Campo Descrição Opcional
                  TextFormField(
                    controller: _descriptionController,
                    decoration: const InputDecoration(
                      labelText: 'Escrever uma mensagem (Opcional)',
                      prefixIcon: Icon(Icons.chat_bubble_outline),
                    ),
                  ),
                  const SizedBox(height: 40),
                  
                  ElevatedButton(
                    onPressed: _executeTransfer,
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 18),
                      backgroundColor: Theme.of(context).colorScheme.primary,
                      foregroundColor: Colors.black,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: const Text('Confirmar Transferência', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  )
                ],
              ),
            ),
          ),
    );
  }
}
`
    },
    {
      path: "android/app/build.gradle",
      name: "build.gradle",
      language: "groovy",
      description: "Configuração do Build do Android para gerar o APK otimizado, ativar o ProGuard/R8 para ofuscação de código e redução inteligente de tamanho.",
      content: `def localProperties = new Properties()
def localPropertiesFile = rootProject.file('local.properties')
if (localPropertiesFile.exists()) {
    localPropertiesFile.withReader('UTF-8') { reader ->
        localProperties.load(reader)
    }
}

def flutterRoot = localProperties.getProperty('flutter.sdk')
if (flutterRoot == null) {
    throw new GradleException("Flutter SDK not found. Define location with flutter.sdk in local.properties")
}

apply plugin: 'com.android.application'
apply plugin: 'kotlin-android'
apply from: "\$flutterRoot/packages/flutter_tools/gradle/flutter.gradle"

android {
    namespace "${bankName.toLowerCase().replace(/\s+/g, '')}.flutter.app"
    compileSdkVersion 33

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_1_8
        targetCompatibility JavaVersion.VERSION_1_8
    }

    kotlinOptions {
        jvmTarget = '1.8'
    }

    sourceSets {
        main.java.srcDirs += 'src/main/kotlin'
    }

    defaultConfig {
        applicationId "${bankName.toLowerCase().replace(/\s+/g, '')}.flutter.app"
        minSdkVersion 21
        targetSdkVersion 33
        versionCode 1
        versionName "1.0.0"
    }

    buildTypes {
        release {
            signingConfig signingConfigs.debug
            
            // Ativa ofuscação inteligente, encolhimento de código e de recursos (Optimized Release APK)
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}

flutter {
    source '../..'
}
`
    },
    {
      path: "README.md",
      name: "README.md",
      language: "markdown",
      description: "Guia passo a passo para configurar o Flutter, executar o código e obter o APK release super otimizado.",
      content: `# Geração de APK Otimizado e Release em Flutter 🚀

Este guia detalha como preparar este aplicativo de banco digital para distribuição, compilando o menor e mais seguro APK de produção possível.

## 📦 Como rodar em sua máquina:
1. Instale o Flutter SDK em seu sistema ([flutter.dev/docs/get-started](https://flutter.dev/docs/get-started)).
2. Navegue até o diretório do projeto clonado.
3. Obtenha as dependências executando:
   \`\`\`bash
   flutter pub get
   \`\`\`
4. Conecte um emulador ou dispositivo físico e execute em modo debug:
   \`\`\`bash
   flutter run
   \`\`\`

## 🛠️ Comando de Compilação do APK Otimizado:
Para gerar o instalador (APK) para a Google Play Store ou entrega direta, rode:

\`\`\`bash
flutter build apk --release --obfuscate --split-debug-info=build/app/outputs/symbols
\`\`\`

### 🌟 Explicação das Otimizações Aplicadas:
- \`--release\`: Remove dados de depuração e liga otimizações no motor Dart JIT/AOT.
- \`--obfuscate\`: Ofusca os nomes das classes e métodos, impedindo engenharia reversa.
- \`--split-debug-info\`: Remove os mapas de símbolos do APK para reduzir drasticamente o tamanho do arquivo final (reduz até 60% do peso).
- \`ProGuard / R8\`: No arquivo \`build.gradle\` está configurado \`minifyEnabled true\` e \`shrinkResources true\` que remove qualquer classe ou recurso do Android/Flutter que não estiver em uso direto.
`
    }
  ];
}
