import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Button, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

const API_URL = 'http://localhost:3000/receitas'; //servidor precisa estar hospedado na mesma máquina que irá executar o frontend, caso seja outra máquina, altere o IP para o IP da rede

export default function App() {
  const [receitas, setReceitas] = useState([]);
  const [nome, setNome] = useState('');
  const [ingredientes, setIngredientes] = useState('');
  const [modoPreparo, setModoPreparo] = useState('');
  const [editarId, setEditarId] = useState(null);

  useEffect(() => {
    fetchReceitas();
  }, []);

  const fetchReceitas = async () => {
    try {
      const res = await axios.get(API_URL);
      setReceitas(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const limparFormulario = () => {
    setNome('');
    setIngredientes('');
    setModoPreparo('');
    setEditarId(null);
  };


  const adicionarOuEditarReceita = async () => {
    const dados = {
      nome,
      ingredientes: ingredientes.split(',').map(i => i.trim()),
      modoPreparo,
    };
  
    try {
      if (editarId) {
        await axios.put(`${API_URL}/${editarId}`, dados);
      } else {
        await axios.post(API_URL, dados);
      }
      limparFormulario();
      fetchReceitas();
    } catch (error) {
      console.error(error);
    }
  };
  

  const carregarParaEditar = (receita) => {
    setNome(receita.nome);
    setIngredientes(receita.ingredientes.join(', '));
    setModoPreparo(receita.modoPreparo);
    setEditarId(receita._id);
  };

  const deletarReceita = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchReceitas();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>App Culinário CRUD</Text>
      <TextInput placeholder="Nome" style={styles.input} value={nome} onChangeText={setNome} />
      <TextInput
        placeholder="Ingredientes (separados por vírgula)"
        style={styles.input}
        value={ingredientes}
        onChangeText={setIngredientes}
      />
      <TextInput
        placeholder="Modo de preparo"
        style={[styles.input, { height: 80 }]}
        multiline
        value={modoPreparo}
        onChangeText={setModoPreparo}
      />
      <Button title={editarId ? "Salvar Alteração" : "Adicionar Receita"} onPress={adicionarOuEditarReceita} />
      <FlatList
        style={{ marginTop: 20 }}
        data={receitas}
        keyExtractor={item => item._id}
        renderItem={({ item }) => (
          <View style={styles.receita}>
            <Text style={styles.nomeReceita}>{item.nome}</Text>
            <Text>{item.ingredientes.join(', ')}</Text>
            <Text>{item.modoPreparo}</Text>
            <Button title="Editar" onPress={() => carregarParaEditar(item)} color="orange" />
            <Button title="Deletar" onPress={() => deletarReceita(item._id)} color="red" />

          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flex: 1 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 10, borderRadius: 5 },
  receita: { marginBottom: 20, padding: 10, borderWidth: 1, borderColor: '#aaa', borderRadius: 5 },
  nomeReceita: { fontSize: 18, fontWeight: 'bold' },
});
