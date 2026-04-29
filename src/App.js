import React, { useState, useEffect } from "react";
import Header from "./Header";
import { v4 as uuidv4 } from "uuid";
import getSymbolFromCurrency from 'currency-symbol-map';
import "./App.css";

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getCurrentMonth = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const arr = () => {
  let data = localStorage.getItem("expense");
  if (data) {
    const parsedData = JSON.parse(data);
    return parsedData.map(item => ({
      ...item,
      date: item.date || getTodayDate()
    }));
  }
  else return [];
};

const BASE_URL = "https://api.exchangeratesapi.io/latest";

const App = () => {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(0);
  const [income, setIncome] = useState(0);
  const [code, setCode] = useState();
  const [list, setList] = useState(arr);
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [fromCurrency, setFromCurrency] = useState("EUR");
  const [date, setDate] = useState(getTodayDate());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

useEffect(() => {
    fetch(BASE_URL)
      .then((res) => res.json())
      .then((data) => {
        
        setCode("$");
        setCurrencyOptions([data.base, ...Object.keys(data.rates)]);

       
       const code=getSymbolFromCurrency(fromCurrency);
      setCode(code);

      });
  }, [fromCurrency]);


 
  const handleSubmit = (e) => {
    e.preventDefault();
    const newItem = {
      id: uuidv4(),
      name: name,
      amount: amount,
      date: date,
    };
    if (name && amount) {
      setList([...list, newItem]);
     
      setName("");
      setAmount(0);
      setDate(getTodayDate());
    }
  };

  React.useEffect(() => {
    localStorage.setItem("expense", JSON.stringify(list));
  }, [list]);

  const reducer = (accumulator, item) => {
    return (accumulator = accumulator + parseInt(item.amount));
  };

  const getTransactionsForMonth = (month) => {
    return list.filter(item => {
      const itemMonth = item.date.substring(0, 7);
      return itemMonth === month;
    });
  };

  const getIncomeTransactions = (transactions) => {
    return transactions.filter(item => parseInt(item.amount) > 0);
  };

  const getExpenseTransactions = (transactions) => {
    return transactions.filter(item => parseInt(item.amount) < 0);
  };

  const currentMonthTransactions = getTransactionsForMonth(selectedMonth);
  const currentMonthIncome = getIncomeTransactions(currentMonthTransactions).reduce(reducer, 0).toFixed(2);
  const currentMonthExpense = Math.abs(getExpenseTransactions(currentMonthTransactions).reduce(reducer, 0)).toFixed(2);
  const currentMonthBalance = currentMonthTransactions.reduce(reducer, 0).toFixed(2);

  const getAvailableMonths = () => {
    const months = new Set();
    // 始终包含当前月份
    months.add(getCurrentMonth());
    list.forEach(item => {
      months.add(item.date.substring(0, 7));
    });
    return Array.from(months).sort().reverse();
  };

  const deleteItem = (id) => {
    setList(list.filter((el) => el.id !== id));
  };

  return (
    <div>
      <Header /><br></br>
      <div style={{display:"flex",justifyContent:"center"}}>
      <h4>Currency:</h4>
      <select
        className="select"
        value={fromCurrency}
        onChange={(e) => setFromCurrency(e.target.value)}
      >
        {currencyOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      </div>
      
      <div style={{display:"flex",justifyContent:"center", margin:"10px 0"}}>
        <h4 style={{marginRight:"10px"}}>Month:</h4>
        <select
          className="select"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          {getAvailableMonths().length > 0 ? (
            getAvailableMonths().map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))
          ) : (
            <option value={getCurrentMonth()}>
              {getCurrentMonth()}
            </option>
          )}
        </select>
      </div>
      
      <div className="inc-exp-container">
        <div>
          <h4>Income</h4>
          <p className="money plus">{code}{currentMonthIncome}</p>
        </div>
        <div>
          <h4>Expense</h4>
          <p className="money minus">{code}{currentMonthExpense}</p>
        </div>
      </div>
      
      <h4>Total Balance for {selectedMonth}: {code}{currentMonthBalance}</h4>
      
      <h4>Add Transaction:</h4>
      <form onSubmit={handleSubmit}>
        <div className="form-control">
          <label htmlFor="date">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="form-control">
          <label htmlFor="text">Item</label>
          <input
            type="text"
            placeholder="Enter Item"
            value={name}
            onChange={(e) => {
              if(e.target.value.length<=15)
              setName(e.target.value)
            }}
          />
        </div>
        <div className="form-control">
          <label htmlFor="amount">
            Amount <br />
            <span style={{fontSize:"12px", color:"#666"}}>Positive for income, negative for expense</span>
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => {
              if(e.target.value.length<=10)
              setAmount(e.target.value)
            }}
          />
        </div>

        <button className="btn">Add Transaction</button>
      </form>
      
      <h4>Transactions for {selectedMonth}:</h4>
      <div className="list">
        {currentMonthTransactions.length === 0 ? (
          <p style={{textAlign:"center", color:"#666"}}>No transactions for this month</p>
        ) : (
          currentMonthTransactions.map((item, id) => {
            return (
              <div key={id}>
                <li className={parseInt(item.amount) > 0 ? "plus": "minus"}>
                  <div>
                    <strong>{item.name}</strong>
                    <div style={{fontSize:"12px", color:"#666"}}>{item.date}</div>
                  </div>
                  <span>{code}{(item.amount)}</span>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="delete-btn"
                  >
                    <i className="fa fa-trash"></i>
                  </button>
                </li>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default App;
