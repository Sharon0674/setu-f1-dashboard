import React from 'react';
import './App.css';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler, TimeScale } from 'chart.js';
import 'chartjs-adapter-date-fns';
import zoomPlugin from 'chartjs-plugin-zoom';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler, TimeScale, zoomPlugin);

// --- LOCAL FORECASTING LOGIC (For the Graph) ---
const getLocalForecast = async (initialBalance, monthlyIncome, allPayments) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    let dailyData = [];
    let balance = initialBalance;
    const incomeDay = 1;
    const paymentsByDate = {};
    allPayments.forEach(p => {
        const dateString = new Date(p.date).toISOString().split('T')[0];
        if (!paymentsByDate[dateString]) paymentsByDate[dateString] = [];
        paymentsByDate[dateString].push({ name: p.name, amount: p.amount });
    });
    const today = new Date();
    for (let i = 0; i < 30; i++) {
        let currentDay = new Date(today);
        currentDay.setDate(today.getDate() + i);
        let dayOfMonth = currentDay.getDate();
        let currentDateString = currentDay.toISOString().split('T')[0];
        let dailyExpenses = [];
        if (dayOfMonth === incomeDay) balance += monthlyIncome;
        if (paymentsByDate[currentDateString]) {
            dailyExpenses = paymentsByDate[currentDateString];
            const totalExpenseAmount = dailyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
            balance -= totalExpenseAmount;
        }
        dailyData.push({ date: currentDay, balance: balance, expenses: dailyExpenses });
    }
    return { dailyData };
};

// --- Other components (LoginPage, ProfilePage, etc.) remain the same ---

const getPotentialPayments = async () => {
  await new Promise(resolve => setTimeout(resolve, 500));
  const today = new Date();
  const nextMonthDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  return [
    { id: 'rent', name: 'Paddock Club Access (Rent)', amount: 25000, date: `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}-05`, isChecked: true },
    { id: 'emi', name: 'Car Chassis (Loan EMI)', amount: 15000, date: `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}-10`, isChecked: true },
  ];
};

const LoginPage = ({ onLogin }) => { /* ... code is unchanged ... */
    return (
        <div className="LoginPage">
            <img src="https://png.pngtree.com/png-vector/20230728/ourmid/pngtree-f1-clipart-cartoon-illustration-of-ferrari-f1-racing-car-vector-png-image_6807260.png" alt="F1 Car" className="LoginImage" />
            <div className="Card">
                <h2 className="CardTitle">RACE CONTROL LOGIN</h2>
                <form onSubmit={(e) => { e.preventDefault(); onLogin('Racer One'); }}>
                    <div className="FormItem"> <label htmlFor="username">Driver Name</label> <input type="text" id="username" defaultValue="Racer One" /> </div>
                    <div className="FormItem" style={{marginTop: '16px'}}> <label htmlFor="password">Password</label> <input type="password" id="password" defaultValue="password" /> </div>
                    <button type="submit" className="Button">Enter The Paddock</button>
                </form>
            </div>
        </div>
    );
};
const ProfilePage = ({ user, onNavigate }) => { /* ... code is unchanged ... */
    return (
        <div className="ProfilePage">
             <img src="https://i.pinimg.com/originals/c7/2a/1a/c72a1a23138b0f023746c0b34ee1a26d.png" alt="Race Track" className="ProfileBackground" />
            <div className="Card">
                <img src={`https://api.dicebear.com/8.x/lorelei/svg?seed=${user}`} alt="User Avatar" className="ProfileImage" />
                <h2 className="CardTitle">{user}</h2>
                <div className="ProfileInfo">
                    <p><strong>Team:</strong> SetuPay Racing</p> <p><strong>Status:</strong> Active</p> <p><strong>Next Race:</strong> Financial Grand Prix</p>
                </div>
                <button className="Button" onClick={() => onNavigate('dashboard')}>Back to Dashboard</button>
            </div>
        </div>
    );
};
const AddExpenseModal = ({ onAdd, onCancel }) => { /* ... code is unchanged ... */
    const [name, setName] = React.useState(''); const [amount, setAmount] = React.useState(''); const [date, setDate] = React.useState('');
    const handleSubmit = (e) => { e.preventDefault(); if (name && amount && date) { onAdd({ id: `custom-${Date.now()}`, name, amount: Number(amount), date, isChecked: true }); } };
    return (
        <div className="ModalOverlay">
            <div className="Card ModalContent">
                <h2 className="CardTitle">Add Unscheduled Pit Stop</h2>
                <form onSubmit={handleSubmit}>
                    <div className="FormItem" style={{marginBottom: '16px'}}> <label>Expense Name</label> <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., New Tires" required /> </div>
                    <div className="FormItem" style={{marginBottom: '16px'}}> <label>Amount (₹)</label> <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g., 5000" required /> </div>
                    <div className="FormItem"> <label>Date</label> <input type="date" value={date} onChange={e => setDate(e.target.value)} required /> </div>
                    <div className="ModalButtons"> <button type="button" className="Button" style={{backgroundColor: '#4A5568'}} onClick={onCancel}>Cancel</button> <button type="submit" className="Button">Add Expense</button> </div>
                </form>
            </div>
        </div>
    );
};

const ResultAnimation = ({ status }) => {
    const [selectedGif, setSelectedGif] = React.useState(null);
    const [key, setKey] = React.useState(0);
    const greenFlagGifs = [ 'https://media.tenor.com/E8-t6g52s4sAAAAM/f1-finish-line.gif', 'https://media.tenor.com/E-8cSAX0_0EAAAAM/f1-red-bull.gif' ];
    const redFlagGifs = [ 'https://media.tenor.com/OqVuw-vvOxAAAAAM/car-dreak.gif', 'https://media.tenor.com/L13-aIOMit4AAAAM/crash-f1.gif', 'https://media.tenor.com/9wO7Xb_vDJgAAAAM/f1-spin.gif' ];
    React.useEffect(() => {
        setKey(prevKey => prevKey + 1);
        if (status === 'green') { const randomIndex = Math.floor(Math.random() * greenFlagGifs.length); setSelectedGif(greenFlagGifs[randomIndex]); }
        else if (status === 'red') { const randomIndex = Math.floor(Math.random() * redFlagGifs.length); setSelectedGif(redFlagGifs[randomIndex]); }
        else { setSelectedGif(null); }
    }, [status]);
    if (!selectedGif) return null;
    return (
        <div className="ResultAnimationContainer" key={key}>
            {status === 'green' && <img src={selectedGif} alt="Car finishing race" className="CarFinishLine" />}
            {status === 'red' && <img src={selectedGif} alt="Car breaking down" className="CarBreakdown" />}
        </div>
    );
};

const DashboardPage = ({ user, onNavigate }) => {
    const [stage, setStage] = React.useState('initial');
    const [financials, setFinancials] = React.useState({ balance: 0, income: 0, payments: [] });
    const [showModal, setShowModal] = React.useState(false);
    
    const handleInitialSubmit = async ({ balance, income }) => {
        const potentialPayments = await getPotentialPayments();
        const initialPayments = potentialPayments.map(p => ({ ...p, isChecked: true }));
        setFinancials({ balance, income, payments: initialPayments });
        setStage('selection');
    };
    
    const addCustomExpense = (expense) => {
        setFinancials(prev => ({ ...prev, payments: [...prev.payments, expense] }));
        setShowModal(false);
    };

    return (
        <div className="DashboardWrapper">
            <div className="Header"> <h1>SetuPay <span>F1</span></h1> <p>FINANCIAL RACE CONTROL</p> </div>
            {stage === 'initial' && <InitialForm onFormSubmit={handleInitialSubmit} onNavigate={onNavigate} />}
            {stage === 'selection' && <DashboardContent financials={financials} setFinancials={setFinancials} onShowModal={() => setShowModal(true)} onNavigate={onNavigate} />}
            {showModal && <AddExpenseModal onAdd={addCustomExpense} onCancel={() => setShowModal(false)} />}
        </div>
    );
};

const InitialForm = ({ onFormSubmit, onNavigate }) => {
  const [balance, setBalance] = React.useState('');
  const [income, setIncome] = React.useState('');
  const handleSubmit = (e) => { e.preventDefault(); onFormSubmit({ balance, income }); };

  return (
    <>
      <div className="TopBar" style={{justifyContent: 'flex-end'}}> <button className="SecondaryButton" onClick={() => onNavigate('profile')}>View Profile</button> </div>
      <div className="Card">
        <form onSubmit={handleSubmit}>
          <h2 className="CardTitle">STEP 1: GRID SETUP</h2>
          <div className="FormGrid">
            <div className="InputGroup"> <label htmlFor="balance">Current Balance (₹)</label> <input type="number" id="balance" required value={balance} onChange={e => setBalance(Number(e.target.value))} /> </div>
            <div className="InputGroup"> <label htmlFor="income">Next Team Payout (₹)</label> <input type="number" id="income" required value={income} onChange={e => setIncome(Number(e.target.value))} /> </div>
          </div>
          <button type="submit" className="Button">Analyze Telemetry</button>
        </form>
      </div>
    </>
  );
};

const DashboardContent = ({ financials, setFinancials, onShowModal, onNavigate }) => {
    const { payments, balance, income } = financials;
    const [isLoadingGraph, setIsLoadingGraph] = React.useState(false);
    const [isLoadingAI, setIsLoadingAI] = React.useState(false);
    const [forecast, setForecast] = React.useState(null); // For the local graph
    const [aiResponse, setAiResponse] = React.useState(''); // For the AI advice

    const handleToggle = (id) => setFinancials(prev => ({...prev, payments: prev.payments.map(p => p.id === id ? { ...p, isChecked: !p.isChecked } : p)}));
    const handleUpdate = (id, field, value) => setFinancials(prev => ({...prev, payments: prev.payments.map(p => p.id === id ? { ...p, [field]: value } : p)}));
    const handleDelete = (id) => setFinancials(prev => ({...prev, payments: prev.payments.filter(p => p.id !== id)}));
    
    // --- HANDLER FOR GRAPH ---
    const handleGenerateGraph = async () => {
        setIsLoadingGraph(true);
        setAiResponse(''); // Clear the other result
        const selectedPayments = payments.filter(p => p.isChecked);
        const forecastData = await getLocalForecast(balance, income, selectedPayments);
        setForecast(forecastData);
        setIsLoadingGraph(false);
    };
    
    // --- HANDLER FOR AI BACKEND ---
    // --- HANDLER FOR AI BACKEND ---
    const handleGetAIAdvice = async () => {
        setIsLoadingAI(true);
        setForecast(null); // Clear the other result
        const selectedPayments = payments.filter(p => p.isChecked);
        try {
            // v-- THIS IS THE LINE YOU'RE ASKING ABOUT --v
            const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/forecast`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ balance, income, payments: selectedPayments }),
            });
            // ^-- IT GOES RIGHT HERE --^
            
            if (!response.ok) throw new Error('Network error');
            const result = await response.json();
            setAiResponse(result.advice);
        } catch (error) {
            console.error("Error fetching forecast:", error);
            setAiResponse("Error: Could not connect to the AI backend. Is the Python server running?");
        }
        setIsLoadingAI(false);
    };

    // --- Chart and Summary Logic (for local graph) ---
    const [summary, setSummary] = React.useState({ text: '', colorClass: '' });
    React.useEffect(() => {
        if (!forecast?.dailyData) return;
        const balances = forecast.dailyData.map(d => d.balance);
        const lowestBalance = Math.min(...balances);
        const formatCurrency = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(value);
        if (lowestBalance < 0) setSummary({ text: `🚩 RED FLAG! Projected shortfall of <strong>${formatCurrency(Math.abs(lowestBalance))}</strong>.`, colorClass: 'red' });
        else if (lowestBalance < (income * 0.1)) setSummary({ text: `⚠️ YELLOW FLAG! Lowest balance is <strong>${formatCurrency(lowestBalance)}</strong>.`, colorClass: 'yellow' });
        else setSummary({ text: `🏁 GREEN FLAG! Financials on track. Lowest balance: <strong>${formatCurrency(lowestBalance)}</strong>.`, colorClass: 'green' });
    }, [forecast, income]);
    
    const chartData = { labels: forecast?.dailyData.map(d => d.date), datasets: [{ label: 'Projected Balance (₹)', data: forecast?.dailyData.map(d => d.balance), borderColor: '#E10600', backgroundColor: 'rgba(225, 6, 0, 0.2)', fill: true, tension: 0.4, pointRadius: 0 }]};
    const options = { responsive: true, maintainAspectRatio: false, scales: { y: { ticks: { color: '#9CA3AF' }, grid: { color: '#4A5568' } }, x: { type: 'time', time: { unit: 'day', tooltipFormat: 'MMM dd, yyyy' }, ticks: { color: '#9CA3AF' }, grid: { color: 'transparent' } } }, plugins: { legend: { display: false }, tooltip: { callbacks: { footer: (tooltipItems) => { const dataIndex = tooltipItems[0].dataIndex; const dayData = forecast.dailyData[dataIndex]; if (dayData.expenses.length === 0) return 'No expenses on this day.'; let footerText = ['\nExpenses:']; dayData.expenses.forEach(exp => { footerText.push(`- ${exp.name}: ₹${exp.amount.toLocaleString()}`); }); return footerText; } } } } };

    return (
      <>
        <div className="Card">
          <div className="TopBar">
            <h2 className="CardTitle" style={{textAlign: 'left', marginBottom: 0}}>MANAGE PIT STOPS</h2>
            <div> <button className="SecondaryButton" style={{marginRight: '16px'}} onClick={onShowModal}>+ Add Expense</button> <button className="SecondaryButton" onClick={() => onNavigate('profile')}>View Profile</button> </div>
          </div>
          <div className="PaymentList">
            {payments.map(p => (
              <div key={p.id} className={`PaymentItem ${p.isChecked ? '' : 'disabled'}`}>
                <input type="checkbox" checked={p.isChecked} onChange={() => handleToggle(p.id)} /> <label className="PaymentItem-grow">{p.name}</label> <span>₹</span>
                <input type="number" value={p.amount} disabled={!p.isChecked} onChange={e => handleUpdate(p.id, 'amount', Number(e.target.value))} />
                <input type="date" value={p.date} disabled={!p.isChecked} onChange={e => handleUpdate(p.id, 'date', e.target.value)} />
                <button type="button" onClick={() => handleDelete(p.id)} className="DeleteButton" title="Delete Expense">&times;</button>
              </div>
            ))}
          </div>
          <div className="ButtonGrid">
            <button className="Button" onClick={handleGenerateGraph} disabled={isLoadingGraph || isLoadingAI}> {isLoadingGraph ? 'Generating...' : 'Generate Graph Projection'} </button>
            <button className="Button" onClick={handleGetAIAdvice} disabled={isLoadingGraph || isLoadingAI}> {isLoadingAI ? 'Asking AI...' : 'Get AI Financial Advice'} </button>
          </div>
        </div>

        {forecast && (
          <div className="Card">
            <ResultAnimation status={summary.colorClass} />
            <h2 className="CardTitle">30-LAP PROJECTION</h2>
            <div className="ChartContainer"><Line options={options} data={chartData} /></div>
            <div className={`SummaryCard ${summary.colorClass}`}><p style={{margin: 0}} dangerouslySetInnerHTML={{ __html: summary.text }}></p></div>
          </div>
        )}

        {(aiResponse || isLoadingAI) && (
          <div className="Card">
            <h2 className="CardTitle">AI RACE STRATEGY</h2>
            <div style={{color: 'white', whiteSpace: 'pre-wrap', fontFamily: 'monospace', lineHeight: '1.6'}}>
                {isLoadingAI ? "Generating advice from the pits..." : aiResponse}
            </div>
          </div>
        )}
      </>
    );
};

function App() {
  const [page, setPage] = React.useState('login');
  const [user, setUser] = React.useState(null);
  const handleLogin = (username) => { setUser(username); setPage('dashboard'); };
  const handleNavigate = (destination) => { setPage(destination); };
  
  const renderPage = () => {
      switch (page) {
          case 'login': return <LoginPage onLogin={handleLogin} />;
          case 'profile': return <ProfilePage user={user} onNavigate={handleNavigate} />;
          case 'dashboard': default: return <DashboardPage user={user} onNavigate={handleNavigate} />;
      }
  };

  return ( <div className="AppContainer"> {renderPage()} </div> );
}

export default App;