#include "crm/repository/InMemoryClientRepository.hpp"

#include <stdexcept>

using namespace std;

namespace crm {

void InMemoryClientRepository::add(const Client& client)
{
    const auto [iterator, inserted] = clients_.emplace(client.id(), client);
    static_cast<void>(iterator);

    if (!inserted) {
        throw invalid_argument("Ya existe un cliente con el identificador " + client.id());
    }
}

optional<Client> InMemoryClientRepository::findById(const string& id) const
{
    const auto iterator = clients_.find(id);
    if (iterator == clients_.end()) {
        return nullopt;
    }

    return iterator->second;
}

vector<Client> InMemoryClientRepository::findAll() const
{
    vector<Client> result;
    result.reserve(clients_.size());

    for (const auto& [id, client] : clients_) {
        static_cast<void>(id);
        result.push_back(client);
    }

    return result;
}

void InMemoryClientRepository::update(const Client& client)
{
    const auto iterator = clients_.find(client.id());
    if (iterator == clients_.end()) {
        throw out_of_range("No existe el cliente " + client.id());
    }

    iterator->second = client;
}

bool InMemoryClientRepository::remove(const string& id)
{
    return clients_.erase(id) > 0;
}

size_t InMemoryClientRepository::size() const
{
    return clients_.size();
}

}  // namespace crm
