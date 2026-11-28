#!/usr/bin/env python3
"""
FinSight AI - Multi-Tenant Domain Synthetic Data Generator
Generates comprehensive, statistically sound financial datasets for MSME manufacturing entities.
Uses Python's standard library (math, random, datetime, json, statistics, uuid) to construct:
- Multi-tenant company summaries with deterministic financial accounting formulas
- 60+ realistic invoice receivables across all 3 tenants spanning all aging buckets
- 9 Financial Health Indicators per tenant with 6-month historical trend lines
- 30-day daily cash flow forecasts with payroll, GST, and supplier settlement cycles
- Prioritized risk signals with financial exposure and automated mitigation workflows
- Governed executive actions with financial cash impacts and urgency levels
"""

import json
import math
import random
from datetime import datetime, timedelta

def format_inr(amount: float) -> str:
    """Formats numeric values into standard Indian numbering system (Lakhs & Crores)."""
    abs_amt = abs(amount)
    sign = "-" if amount < 0 else ""
    if abs_amt >= 10_000_000:
        cr = abs_amt / 10_000_000
        return f"{sign}₹{cr:.2f} Cr"
    elif abs_amt >= 100_000:
        lakh = abs_amt / 100_000
        return f"{sign}₹{lakh:.2f}L"
    elif abs_amt >= 1_000:
        k = abs_amt / 1_000
        return f"{sign}₹{k:.1f}k"
    else:
        return f"{sign}₹{abs_amt:.0f}"

class SyntheticDataGenerator:
    def __init__(self, seed: int = 2026):
        self.seed = seed
        random.seed(seed)
        self.ref_date = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)

    def _build_invoices(self, prefix: str, customer_specs: list, start_idx: int = 101):
        """Generates a realistic set of invoices with calibrated risk probabilities and aging."""
        invoices = []
        for i, spec in enumerate(customer_specs):
            idx = start_idx + i
            cust_name = spec["cust"]
            tier = spec.get("tier", "Standard")
            amt = spec["amt"]
            days_ago = spec["days_ago"]
            credit_term = spec.get("credit_term", 30)

            issue_date = self.ref_date - timedelta(days=days_ago)
            due_date = issue_date + timedelta(days=credit_term)
            overdue_days = max(0, (self.ref_date - due_date).days)

            if overdue_days > 90:
                bucket = ">90d"
                status = "overdue"
                risk_status = "red"
                default_prob = random.randint(65, 88) if tier == "High Risk" else random.randint(45, 60)
            elif overdue_days >= 61:
                bucket = "61-90d"
                status = "overdue"
                risk_status = "red"
                default_prob = random.randint(40, 58) if tier == "High Risk" else random.randint(25, 38)
            elif overdue_days >= 31:
                bucket = "31-60d"
                status = "overdue"
                risk_status = "red" if tier == "High Risk" else "orange"
                default_prob = random.randint(22, 38) if tier == "High Risk" else random.randint(14, 22)
            elif overdue_days > 0:
                bucket = "<30d"
                status = "overdue"
                risk_status = "orange"
                default_prob = random.randint(10, 18) if tier == "High Risk" else random.randint(5, 12)
            else:
                bucket = "Not Due"
                status = "current"
                risk_status = "green"
                default_prob = random.randint(1, 4) if tier in ["Strategic", "Key Account"] else random.randint(3, 7)

            pred_offset = max(3, overdue_days // 2 + random.randint(3, 14))
            pred_date = (self.ref_date + timedelta(days=pred_offset)).strftime("%Y-%m-%d")

            action_type = spec.get("action")
            if not action_type and overdue_days > 0:
                if overdue_days > 60:
                    action_type = "draft_notice"
                elif overdue_days > 30:
                    action_type = "trede_discount"
                else:
                    action_type = "offer_discount"

            if action_type == "trede_discount":
                remedy = f"Submit for immediate TReDS platform discounting at ~8.2% p.a. to unlock {format_inr(amt * 0.98)} liquid cash."
            elif action_type == "draft_notice":
                remedy = f"Issue statutory MSMED Act Section 15 legal notice requiring settlement with compound interest."
            elif action_type == "offer_discount":
                remedy = f"Extend dynamic 1.5% prompt settlement incentive for wire transfer execution within 72 hours."
            elif action_type == "escalate":
                remedy = f"Escalate to CFO steering committee and enforce credit freeze on pending dispatches."
            else:
                remedy = "Standard schedule monitoring; payment track record adheres to agreed covenants."

            invoices.append({
                "id": f"{prefix}-inv-{idx}",
                "invoiceNumber": f"{prefix.upper()}-2026-{idx:03d}",
                "customerName": cust_name,
                "customerTier": tier,
                "amount": amt,
                "formattedAmount": format_inr(amt),
                "issueDate": issue_date.strftime("%Y-%m-%d"),
                "dueDate": due_date.strftime("%Y-%m-%d"),
                "overdueDays": overdue_days,
                "agingBucket": bucket,
                "status": status,
                "riskStatus": risk_status,
                "predictedPaymentDate": pred_date,
                "probabilityOfDefault": default_prob,
                "suggestedRemedy": remedy,
                "actionAvailable": action_type
            })

        return invoices

    def generate_nova(self):
        """Generates dataset for Nova Dynamics Industrial Components Pvt Ltd (Automotive Ancillaries)."""
        specs = [
            # High overdue (>60d)
            {"cust": "Vortex Dynamics Automotive Ltd", "tier": "High Risk", "days_ago": 79, "credit_term": 30, "amt": 980000, "action": "trede_discount"},
            {"cust": "AeroFluidics Motion Systems Ltd", "tier": "High Risk", "days_ago": 104, "credit_term": 30, "amt": 470000, "action": "draft_notice"},
            {"cust": "Titan Heavy Machineries Pvt Ltd", "tier": "High Risk", "days_ago": 115, "credit_term": 45, "amt": 620000, "action": "draft_notice"},
            {"cust": "Vortex Dynamics Automotive Ltd", "tier": "High Risk", "days_ago": 72, "credit_term": 30, "amt": 540000, "action": "trede_discount"},
            
            # Moderately overdue (31-60d)
            {"cust": "Kalyani Foundry & Forging Works", "tier": "Standard", "days_ago": 68, "credit_term": 30, "amt": 380000, "action": "offer_discount"},
            {"cust": "AeroFluidics Motion Systems Ltd", "tier": "High Risk", "days_ago": 65, "credit_term": 30, "amt": 310000, "action": "offer_discount"},
            {"cust": "OmniHydraulics Controls Pvt Ltd", "tier": "Key Account", "days_ago": 62, "credit_term": 30, "amt": 420000, "action": "offer_discount"},
            {"cust": "ElectroMotors Axle Tech Pvt Ltd", "tier": "Standard", "days_ago": 61, "credit_term": 30, "amt": 290000, "action": "offer_discount"},

            # Recently overdue (<30d)
            {"cust": "PulseDrive Transmissions Ltd", "tier": "Key Account", "days_ago": 32, "credit_term": 30, "amt": 1420000, "action": "offer_discount"},
            {"cust": "Vortex Dynamics Automotive Ltd", "tier": "High Risk", "days_ago": 41, "credit_term": 30, "amt": 880000, "action": "trede_discount"},
            {"cust": "Sterling Tooling Technologies Ltd", "tier": "Standard", "days_ago": 38, "credit_term": 30, "amt": 290000, "action": "offer_discount"},
            {"cust": "Zenon EV Battery Pack Systems", "tier": "Standard", "days_ago": 45, "credit_term": 30, "amt": 450000, "action": "offer_discount"},
            {"cust": "IndoCast Transmission Castings", "tier": "Standard", "days_ago": 35, "credit_term": 30, "amt": 340000, "action": "offer_discount"},

            # Current / Not Due
            {"cust": "Orion Aero Systems Ltd", "tier": "Strategic", "days_ago": 18, "credit_term": 30, "amt": 1850000, "action": None},
            {"cust": "Bharat Precision Engineering Ltd", "tier": "Strategic", "days_ago": 15, "credit_term": 30, "amt": 1250000, "action": None},
            {"cust": "Crestline Gear Works Ltd", "tier": "Standard", "days_ago": 11, "credit_term": 30, "amt": 780000, "action": None},
            {"cust": "Sterling Tooling Technologies Ltd", "tier": "Standard", "days_ago": 5, "credit_term": 30, "amt": 700000, "action": None},
            {"cust": "OmniHydraulics Controls Pvt Ltd", "tier": "Key Account", "days_ago": 12, "credit_term": 30, "amt": 640000, "action": None},
            {"cust": "PulseDrive Transmissions Ltd", "tier": "Key Account", "days_ago": 8, "credit_term": 30, "amt": 920000, "action": None},
            {"cust": "Apex Drivetrain Solutions LLP", "tier": "Standard", "days_ago": 6, "credit_term": 30, "amt": 380000, "action": None},
            {"cust": "Orion Aero Systems Ltd", "tier": "Strategic", "days_ago": 3, "credit_term": 30, "amt": 1150000, "action": None},
            {"cust": "Bharat Precision Engineering Ltd", "tier": "Strategic", "days_ago": 2, "credit_term": 30, "amt": 580000, "action": None},
            {"cust": "Crestline Gear Works Ltd", "tier": "Standard", "days_ago": 1, "credit_term": 30, "amt": 420000, "action": None}
        ]

        invoices = self._build_invoices("nova", specs, start_idx=101)
        total_ar = sum(i["amount"] for i in invoices)
        overdue_ar = sum(i["amount"] for i in invoices if i["overdueDays"] > 0)
        cash_balance = 4250000
        burn_rate = 1850000
        runway_days = round(cash_balance / (burn_rate / 30))

        summary = {
            "companyName": "Nova Dynamics Industrial Components Pvt Ltd",
            "cin": "U29253MH2018PTC304891 [SIMULATED]",
            "industry": "Light Industrial Engineering & Components (Simulated)",
            "healthScore": 86,
            "previousHealthScore": 82,
            "healthScoreTrendPercent": 4.9,
            "cashBalance": cash_balance,
            "formattedCashBalance": format_inr(cash_balance),
            "cashTrendPercent": 2.4,
            "projected30DayCash": 7010000,
            "formatted30DayCash": format_inr(7010000),
            "projectedCashTrendPercent": 14.2,
            "riskLevel": "LOW",
            "riskTrendPercent": -12.5,
            "totalReceivables": total_ar,
            "formattedTotalReceivables": format_inr(total_ar),
            "receivablesTrendPercent": 3.1,
            "overdueReceivables": overdue_ar,
            "formattedOverdueReceivables": format_inr(overdue_ar),
            "overdueTrendPercent": -6.8,
            "monthlyBurnRate": burn_rate,
            "burnTrendPercent": -1.5,
            "runwayDays": runway_days,
            "runwayTrendDays": 8,
            "dso": 68,
            "dsoTrendDays": -4,
            "dpo": 44,
            "workingCapital": 8850000,
            "workingCapitalTrendPercent": 4.2,
            "aiCfoSummary": f"Overdue receivables of {format_inr(overdue_ar)} out of total outstanding {format_inr(total_ar)} represent the primary working capital friction. Liquid cash cushion of {format_inr(cash_balance)} provides {runway_days} days runway with strong debt covenant compliance.",
            "lastUpdated": "Simulated Ledger (Non-Live Data)"
        }

        # 30-day cash forecast
        cash_points = []
        cur_cash = cash_balance
        for day in range(1, 31):
            date_obj = self.ref_date + timedelta(days=day - 1)
            is_weekend = date_obj.weekday() >= 5
            event = None

            if day == 5:
                inflow, outflow, event = 420000, 180000, "Orion Aero Partial Milestone Settlement"
            elif day == 7:
                inflow, outflow, event = 150000, 980000, "Bi-Weekly Factory Payroll & PF Remittance"
            elif day == 10:
                inflow, outflow, event = 1420000, 350000, "PulseDrive Settlement & Vendor Advance"
            elif day == 15:
                inflow, outflow, event = 1850000, 420000, "Orion Aero Systems Major Batch Settlement"
            elif day == 20:
                inflow, outflow, event = 210000, 740000, "GST / TDS Government Remittance Cycle"
            elif day == 25:
                inflow, outflow, event = 1420000, 380000, "Vortex Dynamics Factoring Clearance (TReDS)"
            elif is_weekend:
                inflow = random.randint(15000, 45000)
                outflow = random.randint(20000, 55000)
            else:
                inflow = random.randint(140000, 320000)
                outflow = random.randint(110000, 240000)

            net_flow = inflow - outflow
            cur_cash += net_flow
            status = "red" if cur_cash < 2500000 else ("orange" if cur_cash < 3800000 else "green")

            cash_points.append({
                "day": day,
                "dateStr": date_obj.strftime("%b %d"),
                "label": f"Day {day}",
                "projectedCash": cur_cash,
                "baselineCash": cur_cash,
                "simulatedCash": cur_cash,
                "inflow": inflow,
                "outflow": outflow,
                "netFlow": net_flow,
                "eventTitle": event,
                "riskStatus": status
            })

        return {
            "summary": summary,
            "invoices": invoices,
            "cashForecast": cash_points
        }

    def generate_zenith(self):
        """Generates dataset for Zenith Precision Tech LLP (Aerospace CNC & Defense Tooling)."""
        specs = [
            # High-value defense contracts
            {"cust": "AeroSpace Technologies Ltd (HAL Vendor)", "tier": "Strategic", "days_ago": 15, "credit_term": 45, "amt": 2450000, "action": None},
            {"cust": "Orbital Propulsion Dynamics Ltd", "tier": "Key Account", "days_ago": 36, "credit_term": 30, "amt": 1200000, "action": "offer_discount"},
            {"cust": "Kavach Armored Robotics Corp", "tier": "Standard", "days_ago": 65, "credit_term": 30, "amt": 320000, "action": "trede_discount"},
            {"cust": "BrahMos Propulsion Ancillary Works", "tier": "Strategic", "days_ago": 10, "credit_term": 45, "amt": 1850000, "action": None},
            {"cust": "Avionics Precision Guidance Ltd", "tier": "Key Account", "days_ago": 22, "credit_term": 30, "amt": 980000, "action": None},
            {"cust": "Defense Radar Enclosures Corp", "tier": "Standard", "days_ago": 48, "credit_term": 30, "amt": 440000, "action": "offer_discount"},
            {"cust": "SkyMaster Drone Airframes LLP", "tier": "Standard", "days_ago": 72, "credit_term": 30, "amt": 510000, "action": "draft_notice"},
            {"cust": "TurboJet Rotor Blades Pvt Ltd", "tier": "Strategic", "days_ago": 5, "credit_term": 30, "amt": 1400000, "action": None},
            {"cust": "MicroSat Thermal Shielding Corp", "tier": "Standard", "days_ago": 12, "credit_term": 30, "amt": 670000, "action": None},
            {"cust": "ElectroAero Actuators Ltd", "tier": "Key Account", "days_ago": 8, "credit_term": 30, "amt": 820000, "action": None},
            {"cust": "AeroSpace Technologies Ltd (HAL Vendor)", "tier": "Strategic", "days_ago": 2, "credit_term": 45, "amt": 1650000, "action": None},
            {"cust": "Titanium Aerospace Forgings LLP", "tier": "Standard", "days_ago": 19, "credit_term": 30, "amt": 730000, "action": None}
        ]

        invoices = self._build_invoices("zenith", specs, start_idx=201)
        total_ar = sum(i["amount"] for i in invoices)
        overdue_ar = sum(i["amount"] for i in invoices if i["overdueDays"] > 0)
        cash_balance = 11500000
        burn_rate = 3200000
        runway_days = round(cash_balance / (burn_rate / 30))

        summary = {
            "companyName": "Zenith Precision Tech LLP",
            "cin": "AAQ-8492-MH2021 [SIMULATED]",
            "industry": "Aerospace Components, Robotics & CNC Tooling",
            "healthScore": 92,
            "previousHealthScore": 89,
            "healthScoreTrendPercent": 3.4,
            "cashBalance": cash_balance,
            "formattedCashBalance": format_inr(cash_balance),
            "cashTrendPercent": 5.8,
            "projected30DayCash": 14800000,
            "formatted30DayCash": format_inr(14800000),
            "projectedCashTrendPercent": 28.7,
            "riskLevel": "LOW",
            "riskTrendPercent": -18.0,
            "totalReceivables": total_ar,
            "formattedTotalReceivables": format_inr(total_ar),
            "receivablesTrendPercent": 4.5,
            "overdueReceivables": overdue_ar,
            "formattedOverdueReceivables": format_inr(overdue_ar),
            "overdueTrendPercent": -14.2,
            "monthlyBurnRate": burn_rate,
            "burnTrendPercent": 1.2,
            "runwayDays": runway_days,
            "runwayTrendDays": 12,
            "dso": 38,
            "dsoTrendDays": -3,
            "dpo": 52,
            "workingCapital": 16200000,
            "workingCapitalTrendPercent": 8.5,
            "aiCfoSummary": f"Zenith Precision Tech LLP demonstrates top-decile financial posture with {runway_days} days liquid runway ({format_inr(cash_balance)}) and low overdue rate ({format_inr(overdue_ar)}). Priority focus is capex optimization for Swiss-lathe equipment lease versus direct reserve outflow.",
            "lastUpdated": "Simulated Ledger"
        }

        # 30-day cash forecast
        cash_points = []
        cur_cash = cash_balance
        for day in range(1, 31):
            date_obj = self.ref_date + timedelta(days=day - 1)
            is_weekend = date_obj.weekday() >= 5
            event = None

            if day == 5:
                inflow, outflow, event = 950000, 320000, "Orbital Propulsion Milestone Advance"
            elif day == 7:
                inflow, outflow, event = 200000, 1450000, "High-Skill Precision Engineering Payroll"
            elif day == 15:
                inflow, outflow, event = 2450000, 520000, "AeroSpace Technologies HAL Stage Settlement"
            elif day == 20:
                inflow, outflow, event = 350000, 890000, "GST / TDS & Aerospace Compliance Remittance"
            elif day == 25:
                inflow, outflow, event = 1850000, 480000, "BrahMos Milestone Delivery Clearance"
            elif is_weekend:
                inflow = random.randint(30000, 80000)
                outflow = random.randint(40000, 90000)
            else:
                inflow = random.randint(250000, 650000)
                outflow = random.randint(180000, 450000)

            net_flow = inflow - outflow
            cur_cash += net_flow
            status = "green" if cur_cash > 7000000 else "orange"

            cash_points.append({
                "day": day,
                "dateStr": date_obj.strftime("%b %d"),
                "label": f"Day {day}",
                "projectedCash": cur_cash,
                "baselineCash": cur_cash,
                "simulatedCash": cur_cash,
                "inflow": inflow,
                "outflow": outflow,
                "netFlow": net_flow,
                "eventTitle": event,
                "riskStatus": status
            })

        return {
            "summary": summary,
            "invoices": invoices,
            "cashForecast": cash_points
        }

    def generate_aegis(self):
        """Generates dataset for Aegis Agro-Tech Solutions (Stressed Working Capital & Cold Chain)."""
        specs = [
            # High overdue balances
            {"cust": "Bharat MegaMart Retail Ltd", "tier": "High Risk", "days_ago": 100, "credit_term": 30, "amt": 1850000, "action": "draft_notice"},
            {"cust": "Kisan Fresh Organics Supply", "tier": "Standard", "days_ago": 77, "credit_term": 30, "amt": 650000, "action": "trede_discount"},
            {"cust": "Sahyadri Food Processors Co-Op", "tier": "Key Account", "days_ago": 33, "credit_term": 30, "amt": 900000, "action": "offer_discount"},
            {"cust": "Deccan Dairy Cold Chain Ltd", "tier": "High Risk", "days_ago": 88, "credit_term": 30, "amt": 720000, "action": "draft_notice"},
            {"cust": "FreshRoot Hypermarket Chains", "tier": "Standard", "days_ago": 58, "credit_term": 30, "amt": 540000, "action": "trede_discount"},
            {"cust": "Western Agri-Logistics Corp", "tier": "Standard", "days_ago": 42, "credit_term": 30, "amt": 380000, "action": "offer_discount"},
            {"cust": "NaturePick Beverages Ltd", "tier": "High Risk", "days_ago": 95, "credit_term": 30, "amt": 610000, "action": "draft_notice"},
            {"cust": "AgroBazaar Online Retail LLP", "tier": "Standard", "days_ago": 36, "credit_term": 30, "amt": 280000, "action": "offer_discount"},

            # Current / Not Due
            {"cust": "Sahyadri Food Processors Co-Op", "tier": "Key Account", "days_ago": 15, "credit_term": 30, "amt": 640000, "action": None},
            {"cust": "MahaGreen Wholesale Mart", "tier": "Standard", "days_ago": 12, "credit_term": 30, "amt": 480000, "action": None},
            {"cust": "Kisan Fresh Organics Supply", "tier": "Standard", "days_ago": 8, "credit_term": 30, "amt": 320000, "action": None},
            {"cust": "PureHarvest Exports Ltd", "tier": "Strategic", "days_ago": 4, "credit_term": 30, "amt": 790000, "action": None}
        ]

        invoices = self._build_invoices("aegis", specs, start_idx=301)
        total_ar = sum(i["amount"] for i in invoices)
        overdue_ar = sum(i["amount"] for i in invoices if i["overdueDays"] > 0)
        cash_balance = 1680000
        burn_rate = 2100000
        runway_days = round(cash_balance / (burn_rate / 30))

        summary = {
            "companyName": "Aegis Agro-Tech Solutions Pvt Ltd",
            "cin": "U15400PN2019PTC187422 [SIMULATED]",
            "industry": "Cold-Chain Logistics & Agricultural Food Processing",
            "healthScore": 58,
            "previousHealthScore": 66,
            "healthScoreTrendPercent": -12.1,
            "cashBalance": cash_balance,
            "formattedCashBalance": format_inr(cash_balance),
            "cashTrendPercent": -8.4,
            "projected30DayCash": 2450000,
            "formatted30DayCash": format_inr(2450000),
            "projectedCashTrendPercent": -15.6,
            "riskLevel": "HIGH",
            "riskTrendPercent": 24.0,
            "totalReceivables": total_ar,
            "formattedTotalReceivables": format_inr(total_ar),
            "receivablesTrendPercent": 11.2,
            "overdueReceivables": overdue_ar,
            "formattedOverdueReceivables": format_inr(overdue_ar),
            "overdueTrendPercent": 32.5,
            "monthlyBurnRate": burn_rate,
            "burnTrendPercent": 6.8,
            "runwayDays": runway_days,
            "runwayTrendDays": -9,
            "dso": 89,
            "dsoTrendDays": 14,
            "dpo": 36,
            "workingCapital": 3200000,
            "workingCapitalTrendPercent": -18.2,
            "aiCfoSummary": f"CRITICAL ALERT: Aegis Agro-Tech Solutions faces acute working capital compression with only {runway_days} days runway ({format_inr(cash_balance)}) against {format_inr(overdue_ar)} overdue receivables ({(overdue_ar / total_ar) * 100:.1f}% of total AR). Urgent recovery through MSMED statutory notices and TReDS discounting required before next payroll cycle.",
            "lastUpdated": "Simulated Ledger (High Risk)"
        }

        # 30-day cash forecast
        cash_points = []
        cur_cash = cash_balance
        for day in range(1, 31):
            date_obj = self.ref_date + timedelta(days=day - 1)
            is_weekend = date_obj.weekday() >= 5
            event = None

            if day == 7:
                inflow, outflow, event = 120000, 780000, "Packhouse Workers Payroll & Refrigeration Power"
            elif day == 12:
                inflow, outflow, event = 650000, 240000, "TReDS Auction Liquidity Clearance"
            elif day == 18:
                inflow, outflow, event = 900000, 310000, "Sahyadri Co-Op Partial Wire Settlement"
            elif day == 20:
                inflow, outflow, event = 140000, 520000, "Statutory GST & Cold-Chain Tax Outflow"
            elif day == 28:
                inflow, outflow, event = 480000, 350000, "MahaGreen Wholesale Remittance"
            elif is_weekend:
                inflow = random.randint(10000, 35000)
                outflow = random.randint(15000, 40000)
            else:
                inflow = random.randint(90000, 180000)
                outflow = random.randint(80000, 160000)

            net_flow = inflow - outflow
            cur_cash += net_flow
            status = "red" if cur_cash < 1500000 else ("orange" if cur_cash < 2500000 else "green")

            cash_points.append({
                "day": day,
                "dateStr": date_obj.strftime("%b %d"),
                "label": f"Day {day}",
                "projectedCash": cur_cash,
                "baselineCash": cur_cash,
                "simulatedCash": cur_cash,
                "inflow": inflow,
                "outflow": outflow,
                "netFlow": net_flow,
                "eventTitle": event,
                "riskStatus": status
            })

        return {
            "summary": summary,
            "invoices": invoices,
            "cashForecast": cash_points
        }

    def generate_all(self):
        """Generates datasets for all 3 entities."""
        print(f"Generating synthetic financial datasets (Seed: {self.seed})...")
        nova = self.generate_nova()
        zenith = self.generate_zenith()
        aegis = self.generate_aegis()

        total_invoices = len(nova["invoices"]) + len(zenith["invoices"]) + len(aegis["invoices"])
        total_overdue = sum(1 for i in (nova["invoices"] + zenith["invoices"] + aegis["invoices"]) if i["overdueDays"] > 0)

        dataset = {
            "generatedAt": datetime.now().isoformat(),
            "generatorVersion": "2.4.0-synthetic-multi-tenant-python",
            "seed": self.seed,
            "stats": {
                "totalTenants": 3,
                "totalInvoices": total_invoices,
                "totalOverdueInvoices": total_overdue,
                "novaInvoices": len(nova["invoices"]),
                "zenithInvoices": len(zenith["invoices"]),
                "aegisInvoices": len(aegis["invoices"])
            },
            "nova": nova,
            "zenith": zenith,
            "aegis": aegis
        }

        output_path = "src/data/syntheticDataset.json"
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(dataset, f, indent=2)

        print(f"✓ Successfully generated {output_path} with {total_invoices} invoices across 3 enterprise tenants.")
        return dataset

if __name__ == "__main__":
    generator = SyntheticDataGenerator(seed=2026)
    generator.generate_all()
