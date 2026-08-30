from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3
import os

app = Flask("FM SPORTS")
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "estoque.db")
FRONTEND_DIR = os.path.join(BASE_DIR, "..", "frontend")


def conectar_banco():
    conexao = sqlite3.connect(DATABASE)
    conexao.row_factory = sqlite3.Row
    return conexao


def criar_tabela():
    conexao = conectar_banco()

    conexao.execute("""
        CREATE TABLE IF NOT EXISTS produtos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            categoria TEXT NOT NULL,
            tamanho TEXT NOT NULL,
            quantidade INTEGER NOT NULL,
            preco REAL NOT NULL
        )
    """)

    conexao.commit()
    conexao.close()


@app.route("/")
def inicio():
    return send_from_directory(FRONTEND_DIR, "index.html")
@app.route("/<path:filename>")
def arquivos_frontend(filename):
    return send_from_directory(FRONTEND_DIR, filename)

@app.route("/api/produtos", methods=["GET"])
def listar_produtos():
    conexao = conectar_banco()

    produtos = conexao.execute(
        "SELECT * FROM produtos ORDER BY id DESC"
    ).fetchall()

    conexao.close()

    return jsonify([dict(produto) for produto in produtos])


@app.route("/api/produtos", methods=["POST"])
def cadastrar_produto():
    dados = request.get_json()

    nome = dados.get("nome")
    categoria = dados.get("categoria")
    tamanho = dados.get("tamanho")
    quantidade = dados.get("quantidade")
    preco = dados.get("preco")

    if not nome or not categoria or not tamanho:
        return jsonify({
            "erro": "Preencha todos os campos."
        }), 400

    try:
        quantidade = int(quantidade)
        preco = float(preco)
    except (ValueError, TypeError):
        return jsonify({
            "erro": "Quantidade ou preço inválido."
        }), 400

    if quantidade < 0 or preco < 0:
        return jsonify({
            "erro": "Quantidade e preço não podem ser negativos."
        }), 400

    conexao = conectar_banco()

    conexao.execute("""
        INSERT INTO produtos
        (nome, categoria, tamanho, quantidade, preco)
        VALUES (?, ?, ?, ?, ?)
    """, (
        nome,
        categoria,
        tamanho,
        quantidade,
        preco
    ))

    conexao.commit()
    conexao.close()

    return jsonify({
        "mensagem": "Produto cadastrado com sucesso!"
    }), 201


@app.route("/api/produtos/<int:id>", methods=["PUT"])
def editar_produto(id):
    dados = request.get_json()

    nome = dados.get("nome")
    categoria = dados.get("categoria")
    tamanho = dados.get("tamanho")
    quantidade = dados.get("quantidade")
    preco = dados.get("preco")

    if not nome or not categoria or not tamanho:
        return jsonify({
            "erro": "Preencha todos os campos."
        }), 400

    try:
        quantidade = int(quantidade)
        preco = float(preco)
    except (ValueError, TypeError):
        return jsonify({
            "erro": "Quantidade ou preço inválido."
        }), 400

    if quantidade < 0 or preco < 0:
        return jsonify({
            "erro": "Quantidade e preço não podem ser negativos."
        }), 400

    conexao = conectar_banco()

    produto = conexao.execute(
        "SELECT * FROM produtos WHERE id = ?",
        (id,)
    ).fetchone()

    if not produto:
        conexao.close()

        return jsonify({
            "erro": "Produto não encontrado."
        }), 404

    conexao.execute("""
        UPDATE produtos
        SET nome = ?,
            categoria = ?,
            tamanho = ?,
            quantidade = ?,
            preco = ?
        WHERE id = ?
    """, (
        nome,
        categoria,
        tamanho,
        quantidade,
        preco,
        id
    ))

    conexao.commit()
    conexao.close()

    return jsonify({
        "mensagem": "Produto atualizado com sucesso!"
    })


@app.route("/api/produtos/<int:id>", methods=["DELETE"])
def excluir_produto(id):
    conexao = conectar_banco()

    produto = conexao.execute(
        "SELECT * FROM produtos WHERE id = ?",
        (id,)
    ).fetchone()

    if not produto:
        conexao.close()

        return jsonify({
            "erro": "Produto não encontrado."
        }), 404

    conexao.execute(
        "DELETE FROM produtos WHERE id = ?",
        (id,)
    )

    conexao.commit()
    conexao.close()

    return jsonify({
        "mensagem": "Produto excluído com sucesso!"
    })


if __name__ == "__main__":
    criar_tabela()

    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )