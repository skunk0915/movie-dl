# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Video Downloader Chrome拡張機能: Webページ上の動画を検出・ダウンロードするブラウザ拡張

## 開発環境

- プラットフォーム: Windows
- タイプ: Chrome拡張機能（Manifest V3）
- 現在の状態: 基本機能実装完了

## セキュリティ要件

- このプロジェクトは防御的セキュリティタスクのみをサポート
- 悪意のあるコード作成・改良・改善は禁止
- 著作権法を遵守し、合法的なコンテンツのみを対象とする

## 技術スタック

- Chrome Extension API（Manifest V3）
- JavaScript（ES6+）
- HTML5/CSS3
- Chrome Downloads API
- Content Scripts
- Service Worker（Background Script）

## アーキテクチャ

- **manifest.json**: 拡張機能の設定とパーミッション
- **popup.html/popup.js**: ユーザーインターフェース
- **content.js**: Webページ内の動画検出ロジック
- **background.js**: バックグラウンドタスクとダウンロード管理
- **icons/**: 拡張機能のアイコンファイル

## インストール・テスト方法

1. Chrome開発者モード有効化
2. 「パッケージ化されていない拡張機能を読み込む」
3. アイコンファイルを配置（16x16, 32x32, 48x48, 128x128 px）

## 注意事項

- 違法ダウンロードを助長するコードは作成しない
- 利用規約に準拠したダウンロード機能のみを実装
- エラーハンドリングとログ記録を適切に実装