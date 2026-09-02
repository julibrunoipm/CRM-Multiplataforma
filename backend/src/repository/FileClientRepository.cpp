#include "crm/repository/FileClientRepository.hpp"

#include <fstream>
#include <iomanip>
#include <stdexcept>

using namespace std;

namespace crm {

FileClientRepository::FileClientRepository(filesystem::path filePath)
    : filePath_(move(filePath))
{
    load();
}

void FileClientRepository::add(const Client& client)
{
    const auto [iterator, inserted] = clients_.emplace(client.id(), client);
    static_cast<void>(iterator);
    if (!inserted) {
        throw invalid_argument("Ya existe un cliente con el identificador " + client.id());
    }
    save();
}

optional<Client> FileClientRepository::findById(const string& id) const
{
    const auto iterator = clients_.find(id);
    return iterator == clients_.end() ? nullopt : optional<Client>(iterator->second);
}

vector<Client> FileClientRepository::findAll() const
{
    vector<Client> result;
    result.reserve(clients_.size());
    for (const auto& [id, client] : clients_) {
        static_cast<void>(id);
        result.push_back(client);
    }
    return result;
}

void FileClientRepository::update(const Client& client)
{
    const auto iterator = clients_.find(client.id());
    if (iterator == clients_.end()) {
        throw out_of_range("No existe el cliente " + client.id());
    }
    iterator->second = client;
    save();
}

bool FileClientRepository::remove(const string& id)
{
    const bool removed = clients_.erase(id) > 0;
    if (removed) {
        save();
    }
    return removed;
}

size_t FileClientRepository::size() const { return clients_.size(); }

void FileClientRepository::load()
{
    ifstream file(filePath_);
    if (!file) {
        return;
    }

    string id;
    string name;
    string email;
    string phone;
    string needs;
    string sellerId;
    bool active = true;

    while (file >> quoted(id) >> quoted(name) >> quoted(email) >> quoted(phone)
                >> quoted(needs) >> quoted(sellerId) >> active) {
        Client client(id, name, sellerId);
        client.setEmail(email);
        client.setPhone(phone);
        client.setNeeds(needs);
        client.setActive(active);
        clients_.emplace(client.id(), client);
    }

    if (!file.eof()) {
        throw runtime_error("No se pudo leer el archivo de clientes");
    }
}

void FileClientRepository::save() const
{
    if (!filePath_.parent_path().empty()) {
        filesystem::create_directories(filePath_.parent_path());
    }

    ofstream file(filePath_, ios::trunc);
    if (!file) {
        throw runtime_error("No se pudo guardar el archivo de clientes");
    }

    for (const auto& [id, client] : clients_) {
        static_cast<void>(id);
        file << quoted(client.id()) << ' '
             << quoted(client.name()) << ' '
             << quoted(client.email()) << ' '
             << quoted(client.phone()) << ' '
             << quoted(client.needs()) << ' '
             << quoted(client.assignedSellerId()) << ' '
             << client.isActive() << '\n';
    }
}

}  // namespace crm
