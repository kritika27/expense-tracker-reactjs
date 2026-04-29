import React, { useState,useEffect } from "react";
import Header from "./Header";
import { v4 as uuidv4 } from "uuid";
import getSymbolFromCurrency from 'currency-symbol-map';
import "./App.css";

const arr = () => {
  let data = localStorage.getItem("expense");
  if (data) return JSON.parse(localStorage.getItem("expense"));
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
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState(0);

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
      amount: Number(amount),
    };
    if (name && amount) {
      setList([...list, newItem]);
     
      setName("");
      setAmount(0);
    }
  };

  React.useEffect(() => {
    localStorage.setItem("expense", JSON.stringify(list));
  }, [list]);

  const reducer = (accumulator, item) => {
    return accumulator + Number(item.amount);
  };

  const total = list.reduce(reducer, 0).toFixed(2);

  const deleteItem = (id) => {
    setList(list.filter((el) => el.id !== id));
  };

  const editItem = (item) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditAmount(item.amount);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditAmount(0);
  };

  const saveEdit = () => {
    if (editingId && editName.trim() && editAmount !== null && editAmount !== undefined && editAmount !== '') {
      setList(
        list.map((item) =>
          item.id === editingId
            ? { ...item, name: editName, amount: Number(editAmount) }
            : item
        )
      );
      cancelEdit();
    }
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
      <div className="inc-exp-container">
        <div>
          <h4>Income</h4>
          <p className="money plus">{code}{Number(income).toFixed(2)}</p>
        </div>
        <div>
          <h4>Expense</h4>
          <p className="money minus">{code}{total}</p>
        </div>
      </div>
      <h4>Total Monthly Income:</h4>
      <input
        type="text"
        placeholder="Enter Your Income"
        value={income}
        onChange={(e) => setIncome(e.target.value)}
      />
      <br></br>
      <h4>Total Balance:{code}{(Number(income) - Number(total)).toFixed(2)}</h4>
      <form onSubmit={handleSubmit}>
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

        <button className="btn">Add Expense</button>
      </form>
      <div className="list">
        {list.map((item, id) => {
          return (
            <div key={id}>
              {editingId === item.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => {
                      if (e.target.value.length <= 15)
                        setEditName(e.target.value);
                    }}
                    placeholder="Item name"
                    className="edit-input"
                  />
                  <input
                    type="number"
                    value={editAmount}
                    onChange={(e) => {
                      if (e.target.value.length <= 10)
                        setEditAmount(e.target.value);
                    }}
                    placeholder="Amount"
                    className="edit-input"
                  />
                  <button
                    onClick={saveEdit}
                    className="save-btn"
                  >
                    <i className="fa fa-check"></i>
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="cancel-btn"
                  >
                    <i className="fa fa-times"></i>
                  </button>
                </div>
              ) : (
                <li className={item.amount > 0 ? "plus" : "minus"}>
                  {item.name}
                  <span>{code}{Number(item.amount).toFixed(2)}</span>
                  <button
                    onClick={() => editItem(item)}
                    className="edit-btn"
                  >
                    <i className="fa fa-edit"></i>
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="delete-btn"
                  >
                    <i className="fa fa-trash"></i>
                  </button>
                </li>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default App;
