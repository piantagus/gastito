import React, { useReducer, useState, useCallback } from 'react';
import {
  getUsers,
  getCategories,
  getExpenses,
  getCachedExchangeRates,
  getCurrentUserId,
  setCurrentUserId,
  createExpense,
  deleteExpense,
  getCategoryById,
} from '../../api/mock';
import { calculateBalances } from '../../services/calculations';
import { formatCurrency } from '../../services/currency';

export const Dashboard: React.FC = () => {
  const [, forceRefresh] = useReducer(x => x + 1, 0);
  const refresh = useCallback(() => forceRefresh(), []);

  const users = getUsers();
  const categories = getCategories();
  const expenses = getExpenses();
  const exchangeRates = getCachedExchangeRates();
  const currentUserId = getCurrentUserId();
  const currentUser = users.find(u => u.id === currentUserId) || users[0];

  const allUserIds = users.map(u => u.id);

  const balances = calculateBalances(expenses, users, 'USD', exchangeRates);

  // Calculator state
  const [activeUser, setActiveUser] = useState(currentUser.id);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [entry, setEntry] = useState('');
  const [entering, setEntering] = useState(false);
  const [mode, setMode] = useState<'BALANCE' | 'ENTER AMOUNT' | 'SAVED'>('BALANCE');
  const [subText, setSubText] = useState('');

  // Participants for the split — defaults to all users, payer is always included
  const [participants, setParticipants] = useState<string[]>(allUserIds);

  const activeUserObj = users.find(u => u.id === activeUser) || users[0];
  const activeBalance = balances.find(b => b.userId === activeUser);
  const netBalance = activeBalance?.netBalance || 0;

  const recentExpenses = [...expenses]
    .filter(e => e.paidBy === activeUser || e.splitBetween.includes(activeUser))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  const totalRecent = recentExpenses.reduce((sum, e) => sum + e.amount, 0);

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown';

  // Show balance on the LCD
  const showBalance = useCallback(() => {
    setEntering(false);
    setEntry('');
    setParticipants(allUserIds);
    const b = balances.find(bal => bal.userId === activeUser);
    const net = b?.netBalance || 0;
    setMode('BALANCE');
    setSubText(net >= 0 ? 'YOU ARE OWED ▲' : 'YOU OWE ▼');
  }, [activeUser, balances, allUserIds]);

  // Switch who paid. Tap user again to toggle them out of the split.
  const handleUserClick = useCallback((userId: string) => {
    if (userId === activeUser) {
      // Toggle the payer out of the split? No — payer must be in.
      // Instead, switch to entering mode if not already, or cycle back.
      return;
    }
    // Switch payer
    setActiveUser(userId);
    setCurrentUserId(userId);
    // Ensure the new payer is in the participant list
    setParticipants(prev => prev.includes(userId) ? prev : [...prev, userId]);
    if (!entering) showBalance();
  }, [activeUser, entering, showBalance]);

  // Toggle a participant on/off (only for non-active users)
  const toggleParticipant = useCallback((userId: string) => {
    if (userId === activeUser) return; // payer is always included
    setParticipants(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  }, [activeUser]);

  // Switch category
  const handleCategoryClick = useCallback((catId: string) => {
    setActiveCategory(prev => prev === catId ? null : catId);
  }, []);

  // Keypad press
  const handleKeyPress = useCallback((key: string) => {
    if (/[0-9]/.test(key)) {
      if (!entering) {
        setEntering(true);
        setEntry(key);
        setMode('ENTER AMOUNT');
        setSubText(`${participants.length} USERS · PRESS SPLIT =`);
      } else {
        setEntry(prev => prev + key);
      }
    } else if (key === '.') {
      if (!entering) {
        setEntering(true);
        setEntry('0.');
        setMode('ENTER AMOUNT');
        setSubText(`${participants.length} USERS · PRESS SPLIT =`);
      } else if (!entry.includes('.')) {
        setEntry(prev => prev + '.');
      }
    } else if (key === 'C') {
      showBalance();
    } else if (key === '←') {
      if (entering && entry.length > 0) {
        setEntry(prev => prev.slice(0, -1));
        if (entry.length === 1) showBalance();
      }
    }
  }, [entering, entry, participants.length, showBalance]);

  // Keep subtext in sync with participants during entering mode
  React.useEffect(() => {
    if (entering) {
      setSubText(`${participants.length} USER${participants.length !== 1 ? 'S' : ''} · PRESS SPLIT =`);
    }
  }, [participants, entering]);

  // SPLIT = action
  const handleSplit = useCallback(() => {
    if (!entering || !entry) return;
    const total = parseFloat(entry);
    if (isNaN(total) || total <= 0) return;

    const share = total / participants.length;

    // Build description with user names
    const payerName = activeUserObj.name;
    const participantNames = participants
      .map(id => users.find(u => u.id === id)?.name || '')
      .join(', ');

    createExpense({
      description: activeCategory
        ? `${categories.find(c => c.id === activeCategory)?.icon || ''} Split`
        : 'Split expense',
      amount: total,
      currency: 'USD',
      date: new Date().toISOString(),
      paidBy: activeUser,
      splitBetween: participants,
      categories: activeCategory ? [activeCategory] : [],
      notes: `${payerName} paid ${formatCurrency(total, 'USD')} split between ${participantNames}`,
    });

    setMode('SAVED');
    setSubText(`${formatCurrency(share, 'USD')} × ${participants.length} USER${participants.length !== 1 ? 'S' : ''}`);
    setEntering(false);
    setEntry('');
    setTimeout(() => {
      refresh();
      showBalance();
    }, 1500);
  }, [entering, entry, activeUser, activeCategory, participants, users, categories, activeUserObj, refresh, showBalance]);

  // Delete expense
  const handleDeleteExpense = useCallback((expId: string) => {
    deleteExpense(expId);
    refresh();
    showBalance();
  }, [refresh, showBalance]);

  // Get display value
  let displayValue: string;
  let displaySmall = false;
  if (entering) {
    displayValue = entry || '0';
    if (displayValue.length > 10) displaySmall = true;
  } else {
    const abs = Math.abs(netBalance);
    displayValue = formatCurrency(abs, 'USD');
    if (displayValue.length > 12) displaySmall = true;
  }

  // Get active user label
  const userIndex = users.findIndex(u => u.id === activeUser);
  const userLabel = `M${userIndex + 1} · ${activeUserObj.name.toUpperCase()}`;

  return (
    <>
      {/* ========== CALCULATOR ========== */}
      <div className="calculator">
        <div className="brand-row">
          <div className="brand">GASTITO <span className="sub">· SPLIT</span></div>
          <div className="solar"></div>
        </div>

        {/* LCD Display */}
        <div className="display">
          <div className="display-label">
            <span>{mode}</span>
            <span className="user-badge">{userLabel}</span>
          </div>
          <div className={`display-value ${displaySmall ? 'small' : ''}`}>
            {entering ? (entry || '0') : displayValue}
          </div>
          <div className="display-sub">{subText}</div>
        </div>

        {/* Memory Row — Users */}
        {/*
          Active user (who paid) = blue highlight
          Other selected participants = orange outline
          Unselected users = dimmed
          Tap a non-active user to toggle them in/out of the split
        */}
        <div className="memory-row">
          {users.map((user, idx) => {
            const isPayer = user.id === activeUser;
            const isSelected = participants.includes(user.id);
            let className = '';
            if (isPayer) className = 'active';
            else if (isSelected) className = 'in-split';
            // else no extra class

            return (
              <button
                key={user.id}
                className={className}
                onClick={() => isPayer ? handleUserClick(user.id) : toggleParticipant(user.id)}
                onDoubleClick={() => !isPayer && handleUserClick(user.id)}
                title={
                  isPayer
                    ? `${user.name} (who paid) — double-tap another user to switch payer`
                    : isSelected
                      ? `${user.name} — included in split (tap to remove)`
                      : `${user.name} — excluded (tap to include)`
                }
              >
                <span className="m-label">
                  {isPayer ? 'PAID' : isSelected ? 'IN' : 'OUT'}
                </span>
                {user.name}
              </button>
            );
          })}
        </div>

        {/* Function Row — Categories */}
        <div className="function-row">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={activeCategory === cat.id ? 'active' : ''}
              onClick={() => handleCategoryClick(cat.id)}
              title={cat.name}
            >
              {cat.icon}
            </button>
          ))}
        </div>

        {/* Keypad */}
        <div className="keypad">
          <button data-key="7" onClick={() => handleKeyPress('7')}>7</button>
          <button data-key="8" onClick={() => handleKeyPress('8')}>8</button>
          <button data-key="9" onClick={() => handleKeyPress('9')}>9</button>
          <button className="clear" data-key="C" onClick={() => handleKeyPress('C')}>C</button>

          <button data-key="4" onClick={() => handleKeyPress('4')}>4</button>
          <button data-key="5" onClick={() => handleKeyPress('5')}>5</button>
          <button data-key="6" onClick={() => handleKeyPress('6')}>6</button>
          <button className="op" data-key="←" onClick={() => handleKeyPress('←')}>⌫</button>

          <button data-key="1" onClick={() => handleKeyPress('1')}>1</button>
          <button data-key="2" onClick={() => handleKeyPress('2')}>2</button>
          <button data-key="3" onClick={() => handleKeyPress('3')}>3</button>
          <button className="op ent" data-key="ENT" onClick={() => {
            if (entering && entry) handleSplit();
          }} disabled={!entering || !entry} style={{ opacity: entering && entry ? 1 : 0.3 }}>
            ENT
          </button>

          <button data-key="0" onClick={() => handleKeyPress('0')}>0</button>
          <button data-key="." onClick={() => handleKeyPress('.')}>.</button>
          <button
            className="op"
            data-key="PARTY"
            onClick={() => {
              // Reset participants to all users
              setParticipants(allUserIds);
            }}
            style={{ fontSize: 10, letterSpacing: 0.5 }}
            title="Include all users"
          >
            ALL
          </button>
          <button className="equals" data-key="SPLIT" onClick={handleSplit}>
            SPLIT =
          </button>
        </div>
      </div>

      {/* ========== PAPER TAPE (Recent Expenses) ========== */}
      <div className="tape-wrap">
        <div className="tape">
          <div className="tape-header">
            <h3>· RECENT EXPENSES ·</h3>
            <span style={{ fontSize: 10, opacity: 0.5 }}>{activeUserObj.name}</span>
          </div>

          {recentExpenses.length === 0 && (
            <div className="tape-empty">— no expenses yet —</div>
          )}

          {recentExpenses.map(exp => {
            const catIcon = exp.categories.length > 0
              ? (getCategoryById(exp.categories[0])?.icon || '')
              : '';
            return (
              <div key={exp.id} className="tape-row">
                <div className="tape-desc">
                  <span className="desc">{catIcon} {exp.description}</span>
                  <span className="meta">
                    {getUserName(exp.paidBy)} · {new Date(exp.date).toLocaleDateString()}
                    {exp.currency !== 'USD' ? ` · ${exp.currency}` : ''}
                    {' · '}{exp.splitBetween.length} users
                  </span>
                </div>
                <span className="amt">
                  {formatCurrency(exp.amount, exp.currency)}
                </span>
                <button
                  className="tape-del"
                  onClick={() => handleDeleteExpense(exp.id)}
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            );
          })}

          {recentExpenses.length > 0 && (
            <div className="tape-total">
              <span>TOTAL</span>
              <span>{formatCurrency(totalRecent, 'USD')}</span>
            </div>
          )}

          <div className="tape-footer">
            · TAP USERS TO SELECT · ALL = INCLUDE EVERYONE ·
          </div>
        </div>
      </div>
    </>
  );
};