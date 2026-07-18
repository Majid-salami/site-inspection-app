# Site Inspection App — Deployment Guide

This is your app as a real project, ready to go live as a website. Follow these steps in order.

## Step 1 — Put the code on GitHub (10 min)
1. Go to https://github.com and create a free account if you don't have one.
2. Click "New repository", name it `site-inspection-app`, keep it Public, click "Create repository".
3. On your own computer, unzip this project folder, then in a terminal inside the folder run:
   ```
   git init
   git add .
   git commit -m "First version"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/site-inspection-app.git
   git push -u origin main
   ```
   (Replace YOUR-USERNAME with your actual GitHub username — GitHub shows you this exact command on the empty repo page too.)

## Step 2 — Deploy it for free with Vercel (5 min)
1. Go to https://vercel.com and sign up using your GitHub account (one click, no card needed).
2. Click "Add New Project", pick your `site-inspection-app` repo, click "Deploy".
3. Wait ~1 minute. Vercel gives you a live URL like `site-inspection-app.vercel.app` — that's your app, live on the internet, free.

## Step 3 — Buy a domain and connect it (10 min)
1. Buy a domain at https://www.namecheap.com or https://domains.google (~£8-15/year). Something like `yourbusinessname.com`.
2. In Vercel, go to your project → Settings → Domains → add your domain.
3. Vercel shows you 1-2 DNS records to add. Go to your domain registrar's DNS settings, add those records exactly as shown.
4. Wait up to a few hours for it to activate. Your app is now live at your own domain.

## Important note on data storage
Right now, each person's reports are saved in their own browser only (not shared across devices). This is fine for testing and for solo use on one phone. Once you have real customers who need to log in from multiple devices, you'll want a real database — ask Claude to help you add Supabase (free tier) for that when you're ready.

## Making changes later
Any time you want a new feature or a fix, come back to Claude, describe what you want, and I'll update the code — then you just run `git add . && git commit -m "update" && git push` and Vercel automatically redeploys it, live, within about a minute.
